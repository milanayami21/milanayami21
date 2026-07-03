import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "@/lib/payments";

const bodySchema = z.object({
  profileId: z.string().min(1),
  planId: z.string().min(1),
});

// POST /api/checkout
// Создаёт заказ на размещение анкеты по выбранному тарифу и возвращает URL
// оплаты. Именно этот эндпоинт "снимает деньги": без оплаты анкета не выходит.
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные данные" }, { status: 400 });
  }
  const { profileId, planId } = parsed.data;

  const [profile, plan] = await Promise.all([
    prisma.profile.findUnique({ where: { id: profileId } }),
    prisma.plan.findUnique({ where: { id: planId } }),
  ]);

  if (!profile || profile.ownerId !== userId) {
    return NextResponse.json({ error: "Анкета не найдена" }, { status: 404 });
  }
  if (!plan || !plan.isActive) {
    return NextResponse.json({ error: "Тариф недоступен" }, { status: 404 });
  }

  // Создаём заказ + платёж в статусе ожидания.
  const order = await prisma.order.create({
    data: {
      userId,
      profileId,
      planId,
      amountCents: plan.priceCents,
      currency: plan.currency,
      status: "AWAITING_PAYMENT",
      payment: {
        create: {
          provider: (process.env.PAYMENT_PROVIDER ?? "mock").toLowerCase(),
          status: "PENDING",
          amountCents: plan.priceCents,
          currency: plan.currency,
        },
      },
    },
  });

  await prisma.profile.update({
    where: { id: profileId },
    data: { status: "PENDING_PAYMENT" },
  });

  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const provider = getPaymentProvider();
  const checkout = await provider.createCheckout({
    orderId: order.id,
    amountCents: plan.priceCents,
    currency: plan.currency,
    description: `Размещение анкеты «${profile.title}» — ${plan.title}`,
    successUrl: `${appUrl}/dashboard?paid=1`,
    cancelUrl: `${appUrl}/dashboard?cancelled=1`,
  });

  if (checkout.providerRef) {
    await prisma.payment.update({
      where: { orderId: order.id },
      data: { providerRef: checkout.providerRef },
    });
  }

  return NextResponse.json({ redirectUrl: checkout.redirectUrl });
}
