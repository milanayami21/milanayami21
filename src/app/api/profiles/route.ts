import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(10).max(5000),
  city: z.string().min(2).max(80),
  age: z.number().int().min(18).max(99), // жёстко 18+
  services: z.array(z.string()).default([]),
  priceFrom: z.number().int().min(0).optional(),
  phone: z.string().max(40).optional(),
  telegram: z.string().max(80).optional(),
  whatsapp: z.string().max(40).optional(),
});

// GET /api/profiles — публичный список опубликованных анкет (для API/мобилки).
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city") ?? undefined;
  const take = Math.min(Number(searchParams.get("take") ?? 24), 48);

  const profiles = await prisma.profile.findMany({
    where: { status: "PUBLISHED", ...(city ? { city } : {}) },
    orderBy: [{ isTop: "desc" }, { publishedAt: "desc" }],
    take,
    include: { photos: { where: { approved: true }, take: 1, orderBy: { sortOrder: "asc" } } },
  });
  return NextResponse.json({ profiles });
}

// POST /api/profiles — создать черновик анкеты (публикация только после оплаты).
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Требуется вход" }, { status: 401 });
  }

  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Некорректные данные", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const profile = await prisma.profile.create({
    data: { ...parsed.data, ownerId: userId, status: "DRAFT" },
  });

  return NextResponse.json({ profile }, { status: 201 });
}
