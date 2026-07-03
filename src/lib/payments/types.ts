// Единый контракт платёжного провайдера.
// Бизнес-логика зависит ТОЛЬКО от этого интерфейса, а не от конкретного
// эквайринга. Это позволяет локально работать на mock, а в проде подключить
// Verotel/CCBill без переписывания приложения.

export interface CheckoutInput {
  orderId: string;
  amountCents: number;
  currency: string;
  description: string;
  successUrl: string; // куда вернуть пользователя после оплаты
  cancelUrl: string;
}

export interface CheckoutResult {
  // URL hosted-страницы оплаты провайдера, куда редиректим пользователя.
  redirectUrl: string;
  // Ссылка/идентификатор транзакции на стороне провайдера (если уже известен).
  providerRef?: string;
}

export type WebhookResult =
  | { ok: true; orderId: string; providerRef: string; status: "SUCCEEDED" | "FAILED" | "REFUNDED" }
  | { ok: false; reason: string };

export interface PaymentProvider {
  readonly name: string;
  // Создать платёж и вернуть URL для редиректа на оплату.
  createCheckout(input: CheckoutInput): Promise<CheckoutResult>;
  // Разобрать и проверить подпись входящего вебхука от провайдера.
  handleWebhook(req: Request): Promise<WebhookResult>;
}
