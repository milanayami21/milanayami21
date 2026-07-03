import type {
  PaymentProvider,
  CheckoutInput,
  CheckoutResult,
  WebhookResult,
} from "./types";

// Mock-провайдер для локальной разработки без реального эквайринга.
// Вместо hosted-страницы провайдера редиректит на встроенную заглушку
// /checkout/mock, где кнопкой можно эмулировать успешную/неуспешную оплату.
export class MockProvider implements PaymentProvider {
  readonly name = "mock";

  async createCheckout(input: CheckoutInput): Promise<CheckoutResult> {
    const appUrl = process.env.APP_URL ?? "http://localhost:3000";
    const url = new URL("/checkout/mock", appUrl);
    url.searchParams.set("orderId", input.orderId);
    url.searchParams.set("amount", String(input.amountCents));
    url.searchParams.set("currency", input.currency);
    return { redirectUrl: url.toString(), providerRef: `mock_${input.orderId}` };
  }

  async handleWebhook(req: Request): Promise<WebhookResult> {
    // В mock вебхук — это простой JSON без криптоподписи.
    // Реальный провайдер здесь проверял бы HMAC/подпись!
    try {
      const body = (await req.json()) as {
        orderId?: string;
        result?: string;
      };
      if (!body.orderId) return { ok: false, reason: "no orderId" };
      const status = body.result === "success" ? "SUCCEEDED" : "FAILED";
      return {
        ok: true,
        orderId: body.orderId,
        providerRef: `mock_${body.orderId}`,
        status,
      };
    } catch {
      return { ok: false, reason: "invalid payload" };
    }
  }
}
