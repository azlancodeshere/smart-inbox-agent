import prisma from "./prisma";

const GMAIL_API_BASE = "https://gmail.googleapis.com/gmail/v1/users/me";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GMAIL_READONLY_SCOPE = "https://www.googleapis.com/auth/gmail.readonly";
const DEFAULT_MAX_RESULTS = 50;

const SYSTEM_LABELS = new Set([
  "INBOX",
  "SENT",
  "UNREAD",
  "STARRED",
  "IMPORTANT",
  "TRASH",
  "SPAM",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class GmailSyncError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "GmailSyncError";
  }
}

type GmailListResponse = {
  messages?: Array<{ id: string; threadId?: string }>;
};

type GmailLabelsResponse = {
  labels?: Array<{ id: string; name: string }>;
};

type GmailHeader = { name?: string; value?: string };

type GmailPart = {
  mimeType?: string;
  body?: { data?: string; attachmentId?: string };
  parts?: GmailPart[];
  headers?: GmailHeader[];
};

type GmailMessageResponse = {
  id: string;
  threadId?: string;
  labelIds?: string[];
  snippet?: string;
  internalDate?: string;
  payload?: GmailPart;
};

function decodeBase64Url(data: string): string {
  return Buffer.from(data.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
}

function parseAddress(raw?: string): { name?: string; email: string } | null {
  if (!raw) return null;
  const angle = /^(.*?)<([^<>]+)>$/.exec(raw.trim());
  if (angle) {
    const email = angle[2].trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return null;
    const name = angle[1].trim().replace(/^["']|["']$/g, "").trim();
    return { email, name: name || undefined };
  }
  const email = raw.trim().toLowerCase();
  return EMAIL_RE.test(email) ? { email } : null;
}

function getHeader(headers: GmailHeader[] | undefined, name: string): string | undefined {
  return headers?.find((header) => header.name?.toLowerCase() === name.toLowerCase())?.value;
}

function extractBodies(
  part: GmailPart | undefined,
  result: { text?: string; html?: string },
): void {
  if (!part) return;
  const mime = part.mimeType ?? "";
  if (part.body?.data) {
    if (mime === "text/plain" && !result.text) {
      result.text = decodeBase64Url(part.body.data);
    } else if (mime === "text/html" && !result.html) {
      result.html = decodeBase64Url(part.body.data);
    }
  }
  for (const child of part.parts ?? []) extractBodies(child, result);
}

function parseReceivedAt(message: GmailMessageResponse): Date {
  if (message.internalDate) {
    const ms = Number(message.internalDate);
    if (Number.isFinite(ms)) return new Date(ms);
  }
  const header = getHeader(message.payload?.headers, "Date");
  if (header) {
    const parsed = new Date(header);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function hasGmailScope(scope: string | null): boolean {
  return Boolean(scope?.split(" ").includes(GMAIL_READONLY_SCOPE));
}

async function getGoogleAccount(userId: string) {
  const account = await prisma.account.findFirst({
    where: { userId, provider: "google" },
  });
  if (!account || (!account.access_token && !account.refresh_token)) {
    throw new GmailSyncError(400, "Connect your Google account before syncing Gmail");
  }
  if (!hasGmailScope(account.scope)) {
    throw new GmailSyncError(403, "Reconnect your Google account to grant Gmail read access");
  }
  return account;
}

async function getAccessToken(account: {
  id: string;
  access_token: string | null;
  refresh_token: string | null;
  expires_at: number | null;
  scope: string | null;
}): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (account.access_token && (account.expires_at === null || account.expires_at > now + 60)) {
    return account.access_token;
  }
  if (!account.refresh_token) {
    throw new GmailSyncError(401, "Google authorization expired — reconnect your Google account");
  }
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new GmailSyncError(500, "Google OAuth credentials are not configured on the backend");
  }

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: account.refresh_token,
      grant_type: "refresh_token",
    }),
  });
  if (!response.ok) {
    throw new GmailSyncError(401, "Google authorization expired — reconnect your Google account");
  }
  const data = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
    refresh_token?: string;
    scope?: string;
  };
  if (!data.access_token) {
    throw new GmailSyncError(401, "Google did not return an access token");
  }
  if (data.scope && !hasGmailScope(data.scope)) {
    throw new GmailSyncError(403, "Google account is missing the gmail.readonly scope");
  }

  await prisma.account.update({
    where: { id: account.id },
    data: {
      access_token: data.access_token,
      expires_at: now + (data.expires_in ?? 3600),
      ...(data.refresh_token ? { refresh_token: data.refresh_token } : {}),
      ...(data.scope ? { scope: data.scope } : {}),
    },
  });
  return data.access_token;
}

async function gmailGet<T>(path: string, token: string): Promise<T> {
  const response = await fetch(`${GMAIL_API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new GmailSyncError(502, `Gmail API request failed (${response.status})`);
  }
  return (await response.json()) as T;
}

async function getLabelNames(token: string): Promise<Map<string, string>> {
  const data = await gmailGet<GmailLabelsResponse>("/labels", token);
  return new Map((data.labels ?? []).map((label) => [label.id, label.name]));
}

export async function syncGmailEmailsForUser(
  userId: string,
  maxResults = DEFAULT_MAX_RESULTS,
): Promise<{ synced: number; failed: number }> {
  const limit = Math.max(1, Math.min(Math.floor(maxResults), 100));
  const account = await getGoogleAccount(userId);
  const token = await getAccessToken(account);
  const [list, labelNames] = await Promise.all([
    gmailGet<GmailListResponse>(`/messages?maxResults=${limit}`, token),
    getLabelNames(token),
  ]);

  let synced = 0;
  let failed = 0;

  for (const item of (list.messages ?? []).slice(0, limit)) {
    try {
      const message = await gmailGet<GmailMessageResponse>(
        `/messages/${encodeURIComponent(item.id)}?format=full`,
        token,
      );
      const headers = message.payload?.headers;
      const sender = parseAddress(getHeader(headers, "From"));
      if (!sender) {
        failed++;
        continue;
      }
      const bodies: { text?: string; html?: string } = {};
      extractBodies(message.payload, bodies);
      const labelIds = message.labelIds ?? [];
      const labels = labelIds
        .filter((id) => !SYSTEM_LABELS.has(id) && !id.startsWith("CATEGORY_"))
        .map((id) => labelNames.get(id) ?? id);

      const data = {
        gmailId: message.id,
        threadId: message.threadId ?? null,
        senderEmail: sender.email,
        senderName: sender.name ?? null,
        recipient: getHeader(headers, "To") ?? null,
        subject: getHeader(headers, "Subject") ?? null,
        snippet: message.snippet ?? null,
        bodyText: bodies.text ?? null,
        bodyHtml: bodies.html ?? null,
        receivedAt: parseReceivedAt(message),
        isRead: !labelIds.includes("UNREAD"),
        isStarred: labelIds.includes("STARRED"),
        labels,
      };

      await prisma.email.upsert({
        where: { userId_gmailId: { userId, gmailId: message.id } },
        create: { ...data, userId },
        update: data,
      });
      synced++;
    } catch (err) {
      if (err instanceof GmailSyncError && err.statusCode < 500) throw err;
      failed++;
      console.error("Failed to sync Gmail message", item.id, err);
    }
  }

  return { synced, failed };
}
