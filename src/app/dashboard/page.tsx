import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const statusLabels: Record<string, string> = {
  DRAFT: "Черновик",
  PENDING_PAYMENT: "Ожидает оплаты",
  PENDING_REVIEW: "На модерации",
  PUBLISHED: "Опубликована",
  EXPIRED: "Истекла",
  REJECTED: "Отклонена",
  BANNED: "Заблокирована",
};

// Личный кабинет: список анкет пользователя и их статусы.
export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;

  if (!userId) {
    return (
      <p className="text-neutral-400">
        Требуется вход.{" "}
        <Link href="/login" className="text-brand underline">
          Войти
        </Link>
      </p>
    );
  }

  const profiles = await prisma.profile.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold">Мои анкеты</h1>
        <Link href="/profiles/new" className="rounded-lg bg-brand px-4 py-2 font-semibold hover:bg-brand-dark">
          + Новая анкета
        </Link>
      </div>

      {profiles.length === 0 ? (
        <p className="text-neutral-400">У вас пока нет анкет.</p>
      ) : (
        <table className="w-full text-left">
          <thead className="text-sm text-neutral-500">
            <tr>
              <th className="py-2">Анкета</th>
              <th>Статус</th>
              <th>Действует до</th>
            </tr>
          </thead>
          <tbody>
            {profiles.map((p) => (
              <tr key={p.id} className="border-t border-neutral-800">
                <td className="py-3 font-medium">{p.title}</td>
                <td>{statusLabels[p.status] ?? p.status}</td>
                <td className="text-neutral-400">
                  {p.expiresAt ? new Date(p.expiresAt).toLocaleDateString("ru-RU") : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
