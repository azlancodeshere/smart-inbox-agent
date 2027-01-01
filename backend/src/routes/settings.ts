import { Router } from "express";

import prisma from "../lib/prisma";
import { requireAuth } from "../middleware/auth";
import {
  cacheGet,
  cacheSet,
  invalidateUserCache,
  userCacheKey,
} from "../lib/redis";

const router = Router();

const DEFAULT_SETTINGS = {
  autoForward: true,
  autoDraft: true,
  digest: false,
  highOnly: true,
  phone: "",
};

function buildSettings(
  automation: { isEnabled: boolean; autoDraft: boolean; dailyDigest: boolean; notifyHighPriority: boolean } | null,
  user: { whatsappPhone: string | null } | null,
) {
  return {
    autoForward: automation?.isEnabled ?? DEFAULT_SETTINGS.autoForward,
    autoDraft: automation?.autoDraft ?? DEFAULT_SETTINGS.autoDraft,
    digest: automation?.dailyDigest ?? DEFAULT_SETTINGS.digest,
    highOnly: automation?.notifyHighPriority ?? DEFAULT_SETTINGS.highOnly,
    phone: user?.whatsappPhone ?? DEFAULT_SETTINGS.phone,
  };
}

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const cacheKey = userCacheKey(userId, "settings");
    const cached = await cacheGet<unknown>(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const [automation, user] = await Promise.all([
      prisma.automation.findFirst({ where: { userId } }),
      prisma.user.findUnique({ where: { id: userId }, select: { whatsappPhone: true } }),
    ]);

    const payload = { settings: buildSettings(automation, user) };
    await cacheSet(cacheKey, payload);
    return res.json(payload);
  } catch (err) {
    console.error("Get settings error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const updates: {
      isEnabled?: boolean;
      autoDraft?: boolean;
      dailyDigest?: boolean;
      notifyHighPriority?: boolean;
    } = {};

    if (typeof body.autoForward === "boolean") updates.isEnabled = body.autoForward;
    if (typeof body.autoDraft === "boolean") updates.autoDraft = body.autoDraft;
    if (typeof body.digest === "boolean") updates.dailyDigest = body.digest;
    if (typeof body.highOnly === "boolean") updates.notifyHighPriority = body.highOnly;

    const phone =
      typeof body.phone === "string"
        ? body.phone.trim().slice(0, 30)
        : undefined;

    const [automation, user] = await Promise.all([
      Object.keys(updates).length
        ? prisma.automation.upsert({
            where: { userId },
            create: { userId, ...updates },
            update: updates,
          })
        : prisma.automation.findFirst({ where: { userId } }),
      phone !== undefined
        ? prisma.user.update({ where: { id: userId }, data: { whatsappPhone: phone } })
        : prisma.user.findUnique({ where: { id: userId }, select: { whatsappPhone: true } }),
    ]);

    await invalidateUserCache(userId);
    return res.json({ settings: buildSettings(automation, user) });
  } catch (err) {
    console.error("Update settings error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
