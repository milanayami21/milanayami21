import { Suspense } from "react";
import { MockCheckoutClient } from "./MockCheckoutClient";

// Серверная обёртка: useSearchParams() внутри клиентского компонента требует
// Suspense-границы при сборке.
export default function MockCheckoutPage() {
  return (
    <Suspense fallback={<p className="text-neutral-400">Загрузка…</p>}>
      <MockCheckoutClient />
    </Suspense>
  );
}
