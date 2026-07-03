import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  profileId: z.string().min(1),
  action: z.enum(["APPROVE", "REJECT", "BAN"]),
  reason: z.string().max(500).optional(),
});

// POST /api/admin/moderate — решение модератора по анкете.
// APPROVE публикует анкету и выставляет срок из оплаченного тарифа.
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!user?.id || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Нет доступа" }, { status: 403 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }
  const { profileId, action, reason } = parsed.data;

  if (action === "APPROVE") {
    // Берём последний оплаченный заказ, чтобы узнать длительность тарифа.
    const paidOrder = await prisma.order.findFirst({
      where: { profileId, status: "PAID" },
      orderBy: { createdAt: "desc" },
      include: { plan: true },
    });
    if (!paidOrder) {
      return NextResponse.json({ error: "Нет оплаченного заказа" }, { status: 400 });
    }
    const now = new Date();
    const expiresAt = new Date(now.getTime() + paidOrder.plan.durationDays * 86_400_000);

    await prisma.$transaction([
      prisma.profile.update({
        where: { id: profileId },
        data: { status: "PUBLISHED", publishedAt: now, expiresAt, isTop: paidOrder.plan.isTop },
      }),
      prisma.moderationLog.create({
        data: { profileId, moderatorId: user.id, action: "APPROVE", reason },
      }),
    ]);
    return NextResponse.json({ ok: true, expiresAt });
  }

  const newStatus = action === "BAN" ? "BANNED" : "REJECTED";
  await prisma.$transaction([
    prisma.profile.update({ where: { id: profileId }, data: { status: newStatus } }),
    prisma.moderationLog.create({
      data: { profileId, moderatorId: user.id, action, reason },
    }),
  ]);
  return NextResponse.json({ ok: true });
}
