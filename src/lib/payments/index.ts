import type { PaymentProvider } from "./types";
import { MockProvider } from "./mock";
import { VerotelProvider } from "./verotel";

export * from "./types";

// Фабрика: выбирает провайдера по переменной окружения PAYMENT_PROVIDER.
// Добавить CCBill/SegPay — реализовать интерфейс PaymentProvider и дописать case.
export function getPaymentProvider(): PaymentProvider {
  const name = (process.env.PAYMENT_PROVIDER ?? "mock").toLowerCase();
  switch (name) {
    case "verotel":
      return new VerotelProvider();
    case "mock":
    default:
      return new MockProvider();
  }
}
