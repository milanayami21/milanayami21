"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Кнопки одобрения/отклонения анкеты в очереди модерации.
export function ModerationButtons({ profileId }: { profileId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function act(action: "APPROVE" | "REJECT" | "BAN") {
    setBusy(true);
    const reason =
      action === "APPROVE" ? undefined : prompt("Причина?") ?? undefined;
    await fetch("/api/admin/moderate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profileId, action, reason }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex gap-2">
      <button
        disabled={busy}
        onClick={() => act("APPROVE")}
        className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold hover:bg-brand-dark disabled:opacity-50"
      >
        Одобрить
      </button>
      <button
        disabled={busy}
        onClick={() => act("REJECT")}
        className="rounded-lg border border-neutral-700 px-4 py-2 text-sm font-semibold hover:bg-neutral-800 disabled:opacity-50"
      >
        Отклонить
      </button>
      <button
        disabled={busy}
        onClick={() => act("BAN")}
        className="rounded-lg border border-red-800 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-950 disabled:opacity-50"
      >
        Бан
      </button>
    </div>
  );
}
