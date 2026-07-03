import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Страница одной анкеты. Показываем только опубликованные.
export default async function ProfilePage({ params }: { params: { id: string } }) {
  const profile = await prisma.profile.findUnique({
    where: { id: params.id },
    include: { photos: { where: { approved: true }, orderBy: { sortOrder: "asc" } } },
  });

  if (!profile || profile.status !== "PUBLISHED") notFound();

  return (
    <article className="grid gap-8 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-2">
        {profile.photos.length === 0 && (
          <div className="col-span-2 flex aspect-[3/4] items-center justify-center rounded-xl bg-neutral-900 text-neutral-600">
            нет фото
          </div>
        )}
        {profile.photos.map((ph) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={ph.id}
            src={ph.url}
            alt={profile.title}
            className="aspect-[3/4] w-full rounded-xl object-cover"
          />
        ))}
      </div>

      <div>
        <div className="mb-2 flex items-center gap-2">
          <h1 className="text-3xl font-bold">{profile.title}</h1>
          {profile.isTop && (
            <span className="rounded bg-brand px-2 py-0.5 text-sm">VIP</span>
          )}
        </div>
        <p className="mb-4 text-neutral-400">
          {profile.city} · {profile.age} лет
          {profile.priceFrom != null &&
            ` · от ${(profile.priceFrom / 100).toFixed(0)} ${profile.currency}`}
        </p>

        <p className="mb-6 whitespace-pre-wrap text-neutral-200">{profile.description}</p>

        {profile.services.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            {profile.services.map((s) => (
              <span
                key={s}
                className="rounded-full border border-neutral-700 px-3 py-1 text-sm text-neutral-300"
              >
                {s}
              </span>
            ))}
          </div>
        )}

        <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-4">
          <h2 className="mb-2 font-semibold">Контакты</h2>
          <ul className="space-y-1 text-neutral-300">
            {profile.phone && <li>Телефон: {profile.phone}</li>}
            {profile.telegram && <li>Telegram: {profile.telegram}</li>}
            {profile.whatsapp && <li>WhatsApp: {profile.whatsapp}</li>}
            {!profile.phone && !profile.telegram && !profile.whatsapp && (
              <li className="text-neutral-500">не указаны</li>
            )}
          </ul>
        </div>
      </div>
    </article>
  );
}
