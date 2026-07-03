import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { AgeGate } from "@/components/AgeGate";

export const metadata: Metadata = {
  title: "Anketa — платформа размещения анкет",
  description: "Платное размещение анкет с модерацией.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <AgeGate />
        <header className="border-b border-neutral-800">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-xl font-bold text-brand">
              Anketa
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/profiles/new" className="hover:text-brand">
                Разместить анкету
              </Link>
              <Link href="/dashboard" className="hover:text-brand">
                Кабинет
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-neutral-800 py-8 text-center text-sm text-neutral-500">
          <p>Только для лиц старше 18 лет. © {new Date().getFullYear()} Anketa</p>
        </footer>
      </body>
    </html>
  );
}
