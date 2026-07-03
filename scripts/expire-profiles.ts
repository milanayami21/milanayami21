import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Крон-задача: переводит опубликованные анкеты с истёкшим сроком в EXPIRED.
// Запускать по расписанию, например ежедневно:
//   0 3 * * *  cd /app && npm run cron:expire
async function main() {
  const now = new Date();
  const res = await prisma.profile.updateMany({
    where: { status: "PUBLISHED", expiresAt: { lt: now } },
    data: { status: "EXPIRED" },
  });
  console.log(`[expire] переведено в EXPIRED: ${res.count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
