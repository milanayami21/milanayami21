import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ModerationButtons } from "./ModerationButtons";

export const dynamic = "force-dynamic";

// Очередь модерации: оплаченные анкеты, ожидающие проверки.
export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { role?: string } | undefined;
  if (user?.role !== "ADMIN") {
    return <p className="text-neutral-400">Доступ только для администраторов.</p>;
  }

  const pending = await prisma.profile.findMany({
    where: { status: "PENDING_REVIEW" },
    orderBy: { updatedAt: "asc" },
    include: { photos: true, owner: { select: { email: true } } },
  });

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Модерация ({pending.length})</h1>
      {pending.length === 0 ? (
        <p className="text-neutral-400">Очередь пуста.</p>
      ) : (
        <div className="space-y-4">
          {pending.map((p) => (
            <div key={p.id} className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-lg font-semibold">{p.title}</h2>
                <span className="text-sm text-neutral-500">{p.owner.email}</span>
              </div>
              <p className="mb-2 text-sm text-neutral-400">
                {p.city} · {p.age} лет · фото: {p.photos.length}
              </p>
              <p className="mb-4 whitespace-pre-wrap text-neutral-300">{p.description}</p>
              <ModerationButtons profileId={p.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
