import { Router } from "express";

import prisma from "../lib/prisma";
import { requireAuth } from "../middleware/auth";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const activities = await prisma.activity.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return res.json({ activities });
  } catch (err) {
    console.error("Get activities error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

export default router;
