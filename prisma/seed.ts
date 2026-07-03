import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Наполнение БД тарифами, тестовым админом и демо-анкетой.
// id тарифов заданы явно (= code), чтобы форма создания анкеты работала без
// отдельного запроса за списком тарифов.
async function main() {
  await prisma.plan.upsert({
    where: { id: "std-7" },
    update: {},
    create: {
      id: "std-7",
      code: "std-7",
      title: "Стандарт — 7 дней",
      priceCents: 1500,
      currency: "EUR",
      durationDays: 7,
      sortOrder: 1,
    },
  });
  await prisma.plan.upsert({
    where: { id: "std-30" },
    update: {},
    create: {
      id: "std-30",
      code: "std-30",
      title: "Стандарт — 30 дней",
      priceCents: 4000,
      currency: "EUR",
      durationDays: 30,
      sortOrder: 2,
    },
  });
  await prisma.plan.upsert({
    where: { id: "vip-30" },
    update: {},
    create: {
      id: "vip-30",
      code: "vip-30",
      title: "VIP (топ) — 30 дней",
      priceCents: 9000,
      currency: "EUR",
      durationDays: 30,
      isTop: true,
      sortOrder: 3,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      passwordHash: await bcrypt.hash("admin123", 10),
      displayName: "Admin",
      role: "ADMIN",
      ageVerified: true,
    },
  });

  console.log("Seed готов. Админ: admin@example.com / admin123");
  console.log("User id:", admin.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
