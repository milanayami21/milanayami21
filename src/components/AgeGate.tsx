"use client";

import { useEffect, useState } from "react";

// Обязательный для 18+ ресурса возрастной барьер.
// Сохраняет согласие в localStorage. Это НЕ юридическая верификация возраста —
// на этапе 2 добавляется реальная проверка (KYC/провайдер верификации).
export function AgeGate() {
  const [confirmed, setConfirmed] = useState(true);

  useEffect(() => {
    setConfirmed(localStorage.getItem("age_ok") === "1");
  }, []);

  if (confirmed) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
      <div className="max-w-md rounded-2xl border border-neutral-800 bg-neutral-900 p-8 text-center">
        <h2 className="mb-3 text-2xl font-bold">Только для лиц 18+</h2>
        <p className="mb-6 text-neutral-400">
          Сайт содержит материалы для взрослых. Подтвердите, что вам исполнилось
          18 лет и вы согласны с правилами использования.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => {
              localStorage.setItem("age_ok", "1");
              setConfirmed(true);
            }}
            className="flex-1 rounded-lg bg-brand px-4 py-3 font-semibold hover:bg-brand-dark"
          >
            Мне есть 18 лет
          </button>
          <a
            href="https://www.google.com"
            className="flex-1 rounded-lg border border-neutral-700 px-4 py-3 font-semibold hover:bg-neutral-800"
          >
            Выйти
          </a>
        </div>
      </div>
    </div>
  );
}
