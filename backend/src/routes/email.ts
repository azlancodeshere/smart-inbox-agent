import { Router } from "express";

import prisma from "../lib/prisma";


const router = Router();

router.get("/getAllEmail", async (req, res) => {
    try {

        const userId = req.user?.id;
        if (!userId) {
            return res.status(401).json({ error: "Authentication required" });
        }

        const emails = await prisma.email.findMany({
            where: {
                userId: userId, // fetch emails in database who is looged in user
            },
            include: {
                analysis: true,
                replies: true,
            },
            orderBy: {
                receivedAt: "desc",
            },
        });
        return res.json({ emails });




    }

    catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Server error" });

    }


})


export default router;

