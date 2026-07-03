"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Форма создания анкеты (черновик) + выбор тарифа и переход к оплате.
export default function NewProfilePage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);

    // 1) создаём черновик анкеты
    const createRes = await fetch("/api/profiles", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: fd.get("title"),
        description: fd.get("description"),
        city: fd.get("city"),
        age: Number(fd.get("age")),
        services: String(fd.get("services") ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        phone: fd.get("phone") || undefined,
        telegram: fd.get("telegram") || undefined,
      }),
    });

    if (!createRes.ok) {
      const j = await createRes.json().catch(() => ({}));
      setError(j.error ?? "Ошибка создания анкеты (нужен вход?)");
      setBusy(false);
      return;
    }
    const { profile } = await createRes.json();

    // 2) создаём заказ на выбранный тариф и уходим на оплату
    const planId = String(fd.get("planId"));
    const checkoutRes = await fetch("/api/checkout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profileId: profile.id, planId }),
    });
    if (!checkoutRes.ok) {
      const j = await checkoutRes.json().catch(() => ({}));
      setError(j.error ?? "Ошибка оплаты");
      setBusy(false);
      return;
    }
    const { redirectUrl } = await checkoutRes.json();
    router.push(redirectUrl);
  }

  const input =
    "w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 outline-none focus:border-brand";

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-3xl font-bold">Разместить анкету</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <input name="title" required placeholder="Имя / заголовок" className={input} />
        <textarea name="description" required rows={5} placeholder="Описание" className={input} />
        <div className="grid grid-cols-2 gap-4">
          <input name="city" required placeholder="Город" className={input} />
          <input name="age" required type="number" min={18} max={99} placeholder="Возраст (18+)" className={input} />
        </div>
        <input name="services" placeholder="Услуги через запятую" className={input} />
        <div className="grid grid-cols-2 gap-4">
          <input name="phone" placeholder="Телефон" className={input} />
          <input name="telegram" placeholder="Telegram" className={input} />
        </div>

        <div>
          <label className="mb-1 block text-sm text-neutral-400">Тариф размещения</label>
          <select name="planId" required className={input} defaultValue="">
            <option value="" disabled>
              Выберите тариф
            </option>
            {/* id тарифов заданы явно в prisma/seed.ts, чтобы demo работало без
                отдельного запроса. В проде лучше грузить список из GET /api/plans. */}
            <option value="std-7">Стандарт — 7 дней</option>
            <option value="std-30">Стандарт — 30 дней</option>
            <option value="vip-30">VIP (топ) — 30 дней</option>
          </select>
        </div>

        {error && <p className="text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-brand px-4 py-3 font-semibold hover:bg-brand-dark disabled:opacity-50"
        >
          {busy ? "…" : "Перейти к оплате"}
        </button>
      </form>
    </div>
  );
}
