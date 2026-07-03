# Anketa — платформа платного размещения анкет (аналог ginky.nl)

Стартовый проект платформы, где пользователи размещают анкеты и **платят за
публикацию** (оплата за размещение на срок). Стек: **Next.js 14 + TypeScript +
Prisma + PostgreSQL + Tailwind**.

📄 **Подробный план, архитектура и юридические требования:** [`docs/PLAN.md`](docs/PLAN.md)

> ⚠️ Тематика 18+. Mainstream-эквайринг (Stripe/PayPal/ЮKassa) **запрещает**
> такой контент. Платежи сделаны через **адаптер** (`src/lib/payments`): локально
> работает `mock`, в проде подключается adult-провайдер (Verotel/CCBill).
> Обязательны: age-gate, верификация возраста моделей, модерация — см. план.

## Быстрый старт

```bash
cp .env.example .env
docker compose up -d db            # PostgreSQL в Docker
npm install
npx prisma migrate dev --name init # создать таблицы
npm run prisma:seed                # тарифы + админ (admin@example.com / admin123)
npm run dev                        # http://localhost:3000
```

## Демо-флоу оплаты (mock)

1. `/login` — зарегистрируйся.
2. `/profiles/new` — заполни анкету, выбери тариф → «Перейти к оплате».
3. Откроется `/checkout/mock` (заглушка провайдера) → «Оплатить успешно».
4. Вебхук переводит анкету в статус **на модерации**.
5. Войди как админ (`admin@example.com` / `admin123`), открой `/admin` →
   «Одобрить». Анкета публикуется на срок тарифа и появляется на главной.

## Структура

```
docs/PLAN.md              — полный план и требования
prisma/schema.prisma      — модель БД (User, Profile, Plan, Order, Payment, ...)
prisma/seed.ts            — тарифы и админ
src/lib/prisma.ts         — клиент БД
src/lib/auth.ts           — NextAuth (email + пароль)
src/lib/payments/         — АБСТРАКЦИЯ платежей (mock + заготовка Verotel)
src/app/                  — страницы (каталог, анкета, кабинет, админка, оплата)
src/app/api/              — API: profiles, checkout, payments/webhook, admin, auth
scripts/expire-profiles.ts— крон: истечение размещений
```

## Дальше (см. `docs/PLAN.md`)

- Подключить реального adult-провайдера платежей и вебхуки.
- Загрузка фото в S3/R2 + модерация изображений.
- Верификация возраста моделей (KYC), Terms/Privacy, cookie-баннер.
- VIP/поднятие, поиск по гео, антифрод, уведомления.
