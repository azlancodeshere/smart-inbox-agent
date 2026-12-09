import { Router } from "express";

import prisma from "../lib/prisma";
import { requireAuth } from "../middleware/auth";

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

// GET /api/emails/getAllEmail?limit=50
router.get("/getAllEmail", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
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

    return res.json({ emails });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// GET /api/emails/getEmailById/:id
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

// GET /api/emails/syncGmailEmails
// TODO: implement the sync: load the user's Google account tokens (with the
// gmail.readonly scope), fetch messages from the Gmail API and upsert them
// into the Email table. Until then, report the endpoint as unavailable
// rather than crashing on an undefined function.
router.get("/syncGmailEmails", requireAuth, (_req, res) => {
  const userId = _req.user?.id;
  if (!userId) {
    return res.status(401).json({ error: "Authentication required" });
  }

  return res.status(501).json({ error: "Gmail sync is not implemented yet" });
});

// PATCH /api/emails/mark/:id/read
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

    // Scope the write to this user so another user's email can never be changed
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

// DELETE /api/emails/:id
// Delete a single email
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

    // Scope the delete to this user so another user's email can never be removed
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


// PATCH /api/emails/star/:id
// Toggle email star status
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

    // Find email belonging to logged-in user
    const email = await prisma.email.findFirst({
      where: {
        id: emailId,
        userId,
      },
      select: {
        id: true,
        isStarred: true,
      },
    });

    if (!email) {
      return res.status(404).json({
        success: false,
        error: "Email not found",
      });
    }

    // Toggle star status, scoped to the owner
    const result = await prisma.email.updateMany({
      where: {
        id: emailId,
        userId,
      },
      data: {
        isStarred: !email.isStarred,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        error: "Email not found",
      });
    }

    const updatedEmail = await prisma.email.findFirstOrThrow({
      where: {
        id: emailId,
        userId,
      },
    });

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

export default router;
