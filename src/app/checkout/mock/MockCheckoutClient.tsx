"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

// Клиентская часть заглушки оплаты (только для PAYMENT_PROVIDER=mock).
// Кнопки эмулируют ответ провайдера, дёргая наш вебхук.
export function MockCheckoutClient() {
  const params = useSearchParams();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const orderId = params.get("orderId") ?? "";
  const amount = Number(params.get("amount") ?? 0) / 100;
  const currency = params.get("currency") ?? "EUR";

  async function pay(result: "success" | "fail") {
    setBusy(true);
    await fetch("/api/payments/webhook", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ orderId, result }),
    });
    router.push(result === "success" ? "/dashboard?paid=1" : "/dashboard?cancelled=1");
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-8">
      <h1 className="mb-1 text-2xl font-bold">Тестовая оплата</h1>
      <p className="mb-6 text-neutral-400">
        Заглушка провайдера (mock). Заказ <code>{orderId}</code> на сумму{" "}
        <b>
          {amount.toFixed(2)} {currency}
        </b>
        .
      </p>
      <div className="flex gap-3">
        <button
          disabled={busy}
          onClick={() => pay("success")}
          className="flex-1 rounded-lg bg-brand px-4 py-3 font-semibold hover:bg-brand-dark disabled:opacity-50"
        >
          Оплатить успешно
        </button>
        <button
          disabled={busy}
          onClick={() => pay("fail")}
          className="flex-1 rounded-lg border border-neutral-700 px-4 py-3 font-semibold hover:bg-neutral-800 disabled:opacity-50"
        >
          Отклонить
        </button>
      </div>
    </div>
  );
}
