import api from "./api";
import type {
  ActivityEvent,
  DashboardSettings,
  Email,
  MailStatus,
  PipelineStep,
  Priority,
  Tone,
  WhatsAppDelivery,
} from "@/components/dashboard/dashboard-data";

export interface ApiReply {
  id: string;
  emailId: string;
  content: string;
  status: string;
  tone: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiNotification {
  id: string;
  emailId: string | null;
  phoneNumber: string;
  message: string;
  status: string;
  sentAt: string | null;
  createdAt: string;
}

export interface ApiAnalysis {
  category: string;
  priorityLevel: string;
  priorityScore: number;
  confidence: number | null;
  summary: string;
  suggestedAction: string | null;
}

export interface ApiEmail {
  id: string;
  gmailId: string;
  threadId: string | null;
  senderEmail: string;
  senderName: string | null;
  recipient: string | null;
  subject: string | null;
  snippet: string | null;
  bodyText: string | null;
  bodyHtml: string | null;
  receivedAt: string;
  isRead: boolean;
  isStarred: boolean;
  labels: string[];
  analysis: ApiAnalysis | null;
  replies: ApiReply[];
  notifications: ApiNotification[];
}

export interface ApiActivity {
  id: string;
  type: string;
  title: string;
  detail: string | null;
  createdAt: string;
}

const TONES: Tone[] = ["blue", "sky", "violet", "amber", "slate"];

function errorMessage(err: unknown, fallback: string): string {
  const data = (err as { response?: { data?: { error?: string } } })?.response?.data;
  return data?.error ?? fallback;
}

function toneFor(key: string): Tone {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return TONES[hash % TONES.length];
}

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function relativeTime(iso: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days}d`;
}

function formatReceived(iso: string): string {
  return new Date(iso).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatClock(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function priorityFrom(level: string | null | undefined, score: number | null | undefined): Priority {
  const normalized = level?.toLowerCase();
  if (normalized === "high" || normalized === "urgent") return "high";
  if (normalized === "medium" || normalized === "normal") return "medium";
  if (normalized === "low") return "low";
  if (score != null) return score >= 7 ? "high" : score >= 4 ? "medium" : "low";
  return "low";
}

function parseSummary(raw: string | null | undefined): string[] {
  if (!raw?.trim()) return ["No AI summary yet for this email."];
  const fallback = raw
    .split(/\n+/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
      return parsed;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

function variantsFor(draft: string, senderName: string): string[] {
  if (!draft.trim()) return [];
  const firstName = senderName.split(" ")[0] || "there";
  return [
    `Hi ${firstName},\n\n${draft.replace(/^Hi [^,]+,\s*/i, "").trim()}`,
    `${draft.trim()}\n\nBest regards`,
  ];
}

export function mapEmail(row: ApiEmail): Email {
  const replies = [...(row.replies ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const notifications = [...(row.notifications ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const draftReply = replies.find((reply) => reply.status === "DRAFT") ?? null;
  const latestReply = replies[0] ?? null;
  const latestNotification = notifications[0] ?? null;
  const senderName = row.senderName || row.senderEmail.split("@")[0] || "Unknown sender";
  const confidence = row.analysis?.confidence ?? 0;
  const confidencePct = confidence > 0 && confidence <= 1 ? Math.round(confidence * 100) : Math.round(confidence);

  let status: MailStatus = "New";
  if (replies.some((reply) => reply.status === "SENT")) status = "Replied";
  else if (notifications.length > 0) status = "Forwarded";
  else if (row.isRead) status = "Reviewed";

  const whatsapp: WhatsAppDelivery | null = latestNotification
    ? {
        recipient: latestNotification.phoneNumber,
        status: latestNotification.sentAt ? "Delivered" : "Sent",
        time: formatClock(latestNotification.createdAt),
      }
    : null;

  const steps: PipelineStep[] = [
    { label: "Received", detail: formatReceived(row.receivedAt), state: "done" },
    {
      label: "Summarized",
      detail: row.analysis ? row.analysis.category : "Pending analysis",
      state: row.analysis ? "done" : "pending",
    },
    {
      label: "Drafted",
      detail: replies.length ? `${replies.length} reply${replies.length === 1 ? "" : "s"}` : "No draft",
      state: replies.length ? "done" : "pending",
    },
    {
      label: "WhatsApp",
      detail: whatsapp ? whatsapp.status : "Not forwarded",
      state: whatsapp ? "done" : "pending",
    },
  ];

  const draft = draftReply?.content ?? latestReply?.content ?? "";

  return {
    id: row.id,
    ref: `#${row.id.slice(-4).toUpperCase()}`,
    sender: {
      name: senderName,
      email: row.senderEmail,
      initials: initialsFrom(senderName),
      tone: toneFor(row.senderEmail),
    },
    subject: row.subject ?? "(no subject)",
    snippet: row.snippet ?? "",
    body: row.bodyText ?? row.bodyHtml ?? row.snippet ?? "",
    time: relativeTime(row.receivedAt),
    received: formatReceived(row.receivedAt),
    category: row.analysis?.category ?? "Uncategorized",
    priority: priorityFrom(row.analysis?.priorityLevel, row.analysis?.priorityScore),
    score: row.analysis?.priorityScore ?? 0,
    confidence: confidencePct,
    status,
    summary: parseSummary(row.analysis?.summary),
    tags: row.labels ?? [],
    draft,
    alternatives: variantsFor(draft, senderName),
    whatsapp,
    steps,
    starred: row.isStarred,
    draftReplyId: draftReply?.id ?? null,
    replyTone: draftReply?.tone ?? latestReply?.tone ?? "PROFESSIONAL",
  };
}

export function mapActivity(row: ApiActivity): ActivityEvent {
  const meta: Record<string, { icon: ActivityEvent["icon"]; tone: Tone }> = {
    reply_sent: { icon: "send", tone: "blue" },
    whatsapp: { icon: "message", tone: "violet" },
    sync: { icon: "mail", tone: "sky" },
  };
  const style = meta[row.type] ?? { icon: "check" as const, tone: "slate" as const };
  return {
    id: row.id,
    icon: style.icon,
    title: row.title,
    detail: row.detail ?? "",
    time: relativeTime(row.createdAt),
    tone: style.tone,
  };
}

export async function fetchEmails(limit = 50): Promise<Email[]> {
  try {
    const { data } = await api.get<{ emails: ApiEmail[] }>("/emails/getAllEmail", {
      params: { limit },
    });
    return (data.emails ?? []).map(mapEmail);
  } catch (err) {
    throw new Error(errorMessage(err, "Failed to load emails"));
  }
}

export async function searchEmails(query: string): Promise<Email[]> {
  try {
    const { data } = await api.get<{ emails: ApiEmail[] }>("/emails/search", {
      params: { q: query },
    });
    return (data.emails ?? []).map(mapEmail);
  } catch (err) {
    throw new Error(errorMessage(err, "Search failed"));
  }
}

export async function markEmailRead(id: string): Promise<void> {
  try {
    await api.patch(`/emails/mark/${encodeURIComponent(id)}/read`);
  } catch (err) {
    throw new Error(errorMessage(err, "Failed to mark email as read"));
  }
}

export async function starEmail(id: string): Promise<boolean> {
  try {
    const { data } = await api.patch<{ email: { isStarred: boolean } }>(
      `/emails/star/${encodeURIComponent(id)}`,
    );
    return data.email.isStarred;
  } catch (err) {
    throw new Error(errorMessage(err, "Failed to update star"));
  }
}

export async function deleteEmail(id: string): Promise<void> {
  try {
    await api.delete(`/emails/${encodeURIComponent(id)}`);
  } catch (err) {
    throw new Error(errorMessage(err, "Failed to delete email"));
  }
}

export async function saveDraft(
  emailId: string,
  content: string,
  tone: string,
  draftReplyId?: string | null,
): Promise<string> {
  try {
    if (draftReplyId) {
      const { data } = await api.patch<{ reply: ApiReply }>(
        `/emails/replies/${encodeURIComponent(draftReplyId)}`,
        { content, tone: tone.toUpperCase() },
      );
      return data.reply.id;
    }
    const { data } = await api.post<{ reply: ApiReply }>(
      `/emails/${encodeURIComponent(emailId)}/replies`,
      { content, tone: tone.toUpperCase(), status: "DRAFT" },
    );
    return data.reply.id;
  } catch (err) {
    throw new Error(errorMessage(err, "Failed to save draft"));
  }
}

export async function sendReply(
  emailId: string,
  content: string,
  tone: string,
  draftReplyId?: string | null,
): Promise<void> {
  try {
    if (draftReplyId) {
      await api.patch(`/emails/replies/${encodeURIComponent(draftReplyId)}`, {
        content,
        tone: tone.toUpperCase(),
        status: "SENT",
      });
    } else {
      await api.post(`/emails/${encodeURIComponent(emailId)}/replies`, {
        content,
        tone: tone.toUpperCase(),
        status: "SENT",
      });
    }
  } catch (err) {
    throw new Error(errorMessage(err, "Failed to send reply"));
  }
}

export async function forwardToWhatsApp(
  emailId: string,
  phone: string,
  message?: string,
): Promise<void> {
  try {
    await api.post(`/emails/${encodeURIComponent(emailId)}/whatsapp`, {
      phoneNumber: phone,
      ...(message ? { message } : {}),
    });
  } catch (err) {
    throw new Error(errorMessage(err, "Failed to forward summary"));
  }
}

export async function syncGmail(): Promise<{ synced: number; failed: number }> {
  try {
    const { data } = await api.get<{ success: boolean; synced: number; failed: number }>(
      "/emails/syncGmailEmails",
    );
    return { synced: data.synced, failed: data.failed };
  } catch (err) {
    throw new Error(errorMessage(err, "Gmail sync failed"));
  }
}

export async function fetchSettings(): Promise<DashboardSettings> {
  try {
    const { data } = await api.get<{ settings: DashboardSettings }>("/settings");
    return data.settings;
  } catch (err) {
    throw new Error(errorMessage(err, "Failed to load settings"));
  }
}

export async function updateSettings(
  patch: Partial<DashboardSettings>,
): Promise<DashboardSettings> {
  try {
    const { data } = await api.patch<{ settings: DashboardSettings }>("/settings", patch);
    return data.settings;
  } catch (err) {
    throw new Error(errorMessage(err, "Failed to save settings"));
  }
}

export async function fetchActivities(): Promise<ActivityEvent[]> {
  try {
    const { data } = await api.get<{ activities: ApiActivity[] }>("/activities");
    return (data.activities ?? []).map(mapActivity);
  } catch (err) {
    throw new Error(errorMessage(err, "Failed to load activity"));
  }
}
