import Link from "next/link";
import { prisma } from "@/lib/prisma";

// Главная: каталог опубликованных анкет. VIP/топ — выше.
export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: { city?: string };
}) {
  const city = searchParams.city;
  const profiles = await prisma.profile.findMany({
    where: { status: "PUBLISHED", ...(city ? { city } : {}) },
    orderBy: [{ isTop: "desc" }, { publishedAt: "desc" }],
    take: 48,
    include: { photos: { where: { approved: true }, take: 1, orderBy: { sortOrder: "asc" } } },
  });

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Анкеты</h1>

      {profiles.length === 0 ? (
        <p className="text-neutral-400">
          Пока нет опубликованных анкет.{" "}
          <Link href="/profiles/new" className="text-brand underline">
            Разместить первую
          </Link>
          .
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {profiles.map((p) => (
            <Link
              key={p.id}
              href={`/profiles/${p.id}`}
              className="group overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 transition hover:border-brand"
            >
              <div className="aspect-[3/4] bg-neutral-800">
                {p.photos[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.photos[0].url}
                    alt={p.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-neutral-600">
                    нет фото
                  </div>
                )}
              </div>
              <div className="p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{p.title}</span>
                  {p.isTop && (
                    <span className="rounded bg-brand px-1.5 py-0.5 text-xs">VIP</span>
                  )}
                </div>
                <div className="text-sm text-neutral-400">
                  {p.city}, {p.age} лет
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
