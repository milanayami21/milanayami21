import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPaymentProvider } from "@/lib/payments";

// POST/GET /api/payments/webhook
// Провайдер уведомляет об исходе оплаты. Здесь мы верифицируем уведомление и,
// если оплата прошла, отправляем анкету на модерацию (PENDING_REVIEW).
async function handle(req: Request) {
  const provider = getPaymentProvider();
  const result = await provider.handleWebhook(req);

  if (!result.ok) {
    return NextResponse.json({ error: result.reason }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: result.orderId },
    include: { plan: true },
  });
  if (!order) {
    return NextResponse.json({ error: "order not found" }, { status: 404 });
  }

  // Идемпотентность: не обрабатываем повторно уже оплаченный заказ.
  if (order.status === "PAID") {
    return NextResponse.json({ ok: true, note: "already processed" });
  }

  if (result.status === "SUCCEEDED") {
    await prisma.$transaction([
      prisma.payment.update({
        where: { orderId: order.id },
        data: {
          status: "SUCCEEDED",
          providerRef: result.providerRef,
          rawPayload: { via: "webhook", providerRef: result.providerRef },
        },
      }),
      prisma.order.update({ where: { id: order.id }, data: { status: "PAID" } }),
      // Оплата прошла → анкета уходит на пре-модерацию. Публикует уже модератор.
      prisma.profile.update({
        where: { id: order.profileId },
        data: { status: "PENDING_REVIEW", isTop: order.plan.isTop },
      }),
    ]);
  } else {
    await prisma.$transaction([
      prisma.payment.update({
        where: { orderId: order.id },
        data: { status: result.status === "REFUNDED" ? "REFUNDED" : "FAILED" },
      }),
      prisma.order.update({
        where: { id: order.id },
        data: { status: result.status === "REFUNDED" ? "CANCELLED" : "FAILED" },
      }),
    ]);
  }

  return NextResponse.json({ ok: true });
}

export const POST = handle;
export const GET = handle; // некоторые провайдеры (Verotel) шлют GET-postback
