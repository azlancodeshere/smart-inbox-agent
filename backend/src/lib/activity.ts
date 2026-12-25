import prisma from "./prisma";

export async function recordActivity(
  userId: string,
  type: string,
  title: string,
  detail?: string | null,
) {
  return prisma.activity.create({
    data: { userId, type, title, detail: detail ?? null },
  });
}
