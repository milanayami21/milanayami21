import crypto from "crypto";
import type {
  PaymentProvider,
  CheckoutInput,
  CheckoutResult,
  WebhookResult,
} from "./types";

// Заготовка адаптера Verotel / FlexPay — один из немногих провайдеров,
// официально работающих с 18+ контентом.
// Документация: https://www.verotel.com/en/integration.html
//
// ВНИМАНИЕ: это скелет. Перед продом сверься с актуальной докой Verotel по
// формату подписи (обычно SHA-256 от отсортированных параметров + signatureKey)
// и списку обязательных полей. Ключи берутся из .env.
export class VerotelProvider implements PaymentProvider {
  readonly name = "verotel";
  private shopId = process.env.VEROTEL_SHOP_ID ?? "";
  private signatureKey = process.env.VEROTEL_SIGNATURE_KEY ?? "";

  private sign(params: Record<string, string>): string {
    // Подпись Verotel: SHA256 от "signatureKey:val1:val2:..." по отсортированным ключам.
    const sorted = Object.keys(params)
      .sort()
      .map((k) => params[k]);
    const base = [this.signatureKey, ...sorted].join(":");
    return crypto.createHash("sha256").update(base).digest("hex").toLowerCase();
  }

  async createCheckout(input: CheckoutInput): Promise<CheckoutResult> {
    const params: Record<string, string> = {
      shopID: this.shopId,
      priceAmount: (input.amountCents / 100).toFixed(2),
      priceCurrency: input.currency,
      description: input.description,
      referenceID: input.orderId,
      backURL: input.successUrl,
      declineURL: input.cancelUrl,
      type: "purchase",
      version: "3",
    };
    params.signature = this.sign(params);

    const url = new URL("https://secure.verotel.com/startorder");
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    return { redirectUrl: url.toString(), providerRef: input.orderId };
  }

  async handleWebhook(req: Request): Promise<WebhookResult> {
    const url = new URL(req.url);
    const params: Record<string, string> = {};
    url.searchParams.forEach((v, k) => {
      if (k !== "signature") params[k] = v;
    });
    const received = url.searchParams.get("signature") ?? "";
    const expected = this.sign(params);
    if (received.toLowerCase() !== expected) {
      return { ok: false, reason: "bad signature" };
    }
    const orderId = params.referenceID;
    if (!orderId) return { ok: false, reason: "no referenceID" };

    const event = (params.event ?? "").toLowerCase();
    const status =
      event === "sale" || event === "rebill"
        ? "SUCCEEDED"
        : event === "refund" || event === "chargeback"
        ? "REFUNDED"
        : "FAILED";

    return { ok: true, orderId, providerRef: params.transactionID ?? orderId, status };
  }
}
