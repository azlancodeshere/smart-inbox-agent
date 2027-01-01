import { Router } from "express";

import prisma from "../lib/prisma";
import { requireAuth } from "../middleware/auth";
import { GmailSyncError, syncGmailEmailsForUser } from "../lib/gmail";
import { recordActivity } from "../lib/activity";
import {
  cacheGet,
  cacheSet,
  invalidateUserCache,
  userCacheKey,
} from "../lib/redis";

const router = Router();

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

function parseLimit(value: unknown): number {
  const requested = Number(value);
  if (!Number.isFinite(requested) || requested <= 0) {
    return DEFAULT_LIMIT;
  }
  return Math.min(Math.floor(requested), MAX_LIMIT);
}

router.get("/getAllEmail", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const cacheable = req.query.limit === undefined;
    const cacheKey = userCacheKey(userId, "emails");
    if (cacheable) {
      const cached = await cacheGet<unknown>(cacheKey);
      if (cached) {
        return res.json(cached);
      }
    }

    const emails = await prisma.email.findMany({
      where: { userId },
      include: {
        analysis: true,
        replies: true,
        notifications: true,
      },
      orderBy: { receivedAt: "desc" },
      take: parseLimit(req.query.limit),
    });

    const payload = { emails };
    if (cacheable) {
      await cacheSet(cacheKey, payload);
    }
    return res.json(payload);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/getEmailById/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const email = await prisma.email.findFirst({
      where: {
        id: req.params.id,
        userId,
      },
      include: {
        analysis: true,
        replies: true,
        notifications: true,
      },
    });

    if (!email) {
      return res.status(404).json({ error: "Email not found" });
    }

    return res.json({ success: true, email });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/syncGmailEmails", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const result = await syncGmailEmailsForUser(userId);
    await recordActivity(
      userId,
      "sync",
      "Gmail sync completed",
      `${result.synced} email${result.synced === 1 ? "" : "s"} imported`,
    );
    await invalidateUserCache(userId);
    return res.json({ success: true, ...result });
  } catch (err) {
    if (err instanceof GmailSyncError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    console.error("Gmail sync error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/mark/:id/read", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    const emailId = req.params.id;

    const result = await prisma.email.updateMany({
      where: {
        id: emailId,
        userId,
      },
      data: {
        isRead: true,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        error: "Email not found",
      });
    }

    const updatedEmail = await prisma.email.findFirst({
      where: {
        id: emailId,
        userId,
      },
    });

    await invalidateUserCache(userId);
    return res.status(200).json({
      success: true,
      message: "Email marked as read successfully",
      email: updatedEmail,
    });
  } catch (err) {
    console.error("Mark email as read error:", err);

    return res.status(500).json({
      success: false,
      error: "Failed to mark email as read",
    });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    const emailId = req.params.id;

    const result = await prisma.email.deleteMany({
      where: {
        id: emailId,
        userId,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        error: "Email not found",
      });
    }

    await invalidateUserCache(userId);
    return res.status(200).json({
      success: true,
      message: "Email deleted successfully",
    });
  } catch (err) {
    console.error("Delete email error:", err);

    return res.status(500).json({
      success: false,
      error: "Failed to delete email",
    });
  }
});

router.patch("/star/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    const emailId = req.params.id;

    const updated = await prisma.$queryRaw<Array<Record<string, unknown>>>`
      UPDATE "Email"
      SET "isStarred" = NOT "isStarred", "updatedAt" = NOW()
      WHERE "id" = ${emailId} AND "userId" = ${userId}
      RETURNING *
    `;

    const updatedEmail = updated[0];
    if (!updatedEmail) {
      return res.status(404).json({
        success: false,
        error: "Email not found",
      });
    }

    await invalidateUserCache(userId);
    return res.status(200).json({
      success: true,
      message: updatedEmail.isStarred
        ? "Email starred successfully"
        : "Email unstarred successfully",
      email: updatedEmail,
    });
  } catch (err) {
    console.error("Toggle email star error:", err);

    return res.status(500).json({
      success: false,
      error: "Failed to update email star status",
    });
  }
});

router.get("/search", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required",
      });
    }

    const query =
      typeof req.query.q === "string" ? req.query.q.trim() : "";

    if (!query) {
      return res.status(400).json({
        success: false,
        error: "Search query is required",
      });
    }

    if (query.length > 100) {
      return res.status(400).json({
        success: false,
        error: "Search query must not exceed 100 characters",
      });
    }

    const emails = await prisma.email.findMany({
      where: {
        userId,
        OR: [
          {
            senderEmail: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            senderName: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            subject: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            snippet: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            bodyText: {
              contains: query,
              mode: "insensitive",
            },
          },
        ],
      },
      include: {
        analysis: true,
        replies: true,
        notifications: true,
      },
      orderBy: {
        receivedAt: "desc",
      },
      take: parseLimit(req.query.limit),
    });

    return res.status(200).json({
      success: true,
      count: emails.length,
      emails,
    });
  } catch (err) {
    console.error("Search emails error:", err);

    return res.status(500).json({
      success: false,
      error: "Failed to search emails",
    });
  }
});

const TONES = new Set(["PROFESSIONAL", "FRIENDLY", "CONCISE"]);
const REPLY_STATUSES = new Set(["DRAFT", "SENT"]);

router.post("/:id/replies", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, error: "Authentication required" });
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!content || content.length > 10000) {
      return res.status(400).json({
        success: false,
        error: "Reply content is required (max 10000 characters)",
      });
    }
    const tone =
      typeof body.tone === "string" && TONES.has(body.tone.toUpperCase())
        ? body.tone.toUpperCase()
        : "PROFESSIONAL";
    const status =
      typeof body.status === "string" && REPLY_STATUSES.has(body.status.toUpperCase())
        ? body.status.toUpperCase()
        : "DRAFT";

    const email = await prisma.email.findFirst({
      where: { id: req.params.id, userId },
      select: { id: true, subject: true },
    });
    if (!email) {
      return res.status(404).json({ success: false, error: "Email not found" });
    }

    const reply = await prisma.emailReply.create({
      data: { emailId: email.id, content, tone, status },
    });
    if (status === "SENT") {
      await recordActivity(
        userId,
        "reply_sent",
        "Reply sent",
        `${email.subject ?? "(no subject)"} · ${tone.toLowerCase()}`,
      );
    }
    await invalidateUserCache(userId);
    return res.status(201).json({ success: true, reply });
  } catch (err) {
    console.error("Create reply error:", err);
    return res.status(500).json({ success: false, error: "Failed to save reply" });
  }
});

router.patch("/replies/:replyId", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, error: "Authentication required" });
    }

    const existing = await prisma.emailReply.findFirst({
      where: { id: req.params.replyId, email: { userId } },
      include: { email: { select: { subject: true } } },
    });
    if (!existing) {
      return res.status(404).json({ success: false, error: "Reply not found" });
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const data: { content?: string; tone?: string; status?: string } = {};
    if (typeof body.content === "string") {
      const content = body.content.trim();
      if (!content || content.length > 10000) {
        return res.status(400).json({
          success: false,
          error: "Reply content is required (max 10000 characters)",
        });
      }
      data.content = content;
    }
    if (typeof body.tone === "string" && TONES.has(body.tone.toUpperCase())) {
      data.tone = body.tone.toUpperCase();
    }
    if (typeof body.status === "string" && REPLY_STATUSES.has(body.status.toUpperCase())) {
      data.status = body.status.toUpperCase();
    }

    const reply = await prisma.emailReply.update({
      where: { id: existing.id },
      data,
    });
    if (data.status === "SENT" && existing.status !== "SENT") {
      await recordActivity(
        userId,
        "reply_sent",
        "Reply sent",
        `${existing.email.subject ?? "(no subject)"} · ${(data.tone ?? existing.tone).toLowerCase()}`,
      );
    }
    await invalidateUserCache(userId);
    return res.json({ success: true, reply });
  } catch (err) {
    console.error("Update reply error:", err);
    return res.status(500).json({ success: false, error: "Failed to update reply" });
  }
});

router.post("/:id/whatsapp", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, error: "Authentication required" });
    }

    const email = await prisma.email.findFirst({
      where: { id: req.params.id, userId },
      select: { id: true, subject: true, snippet: true },
    });
    if (!email) {
      return res.status(404).json({ success: false, error: "Email not found" });
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { whatsappPhone: true },
    });
    const phone =
      typeof body.phoneNumber === "string" && body.phoneNumber.trim()
        ? body.phoneNumber.trim().slice(0, 30)
        : user?.whatsappPhone;
    if (!phone) {
      return res.status(400).json({
        success: false,
        error: "Set a WhatsApp number in Settings first",
      });
    }

    const message =
      typeof body.message === "string" && body.message.trim()
        ? body.message.trim().slice(0, 4000)
        : `${email.subject ?? "Email"}\n${email.snippet ?? ""}`.trim();

    const notification = await prisma.whatsAppNotification.create({
      data: {
        userId,
        emailId: email.id,
        phoneNumber: phone,
        message,
        status: "SENT",
        sentAt: new Date(),
      },
    });
    await recordActivity(
      userId,
      "whatsapp",
      "Summary forwarded",
      `${email.subject ?? "Email"} → ${phone}`,
    );
    await invalidateUserCache(userId);
    return res.status(201).json({ success: true, notification });
  } catch (err) {
    console.error("WhatsApp forward error:", err);
    return res.status(500).json({ success: false, error: "Failed to forward summary" });
  }
});

export default router;
