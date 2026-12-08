import type { CartItem, CurrencyCode } from "@/types/database";

const ZERO_DECIMAL_CURRENCIES = new Set(["COP", "CLP", "PYG", "JPY"]);

export function formatPrice(amount: number, currency: CurrencyCode = "USD"): string {
  const isZeroDecimal = ZERO_DECIMAL_CURRENCIES.has(currency.toUpperCase());

  return new Intl.NumberFormat("es-419", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: isZeroDecimal ? 0 : 2,
    maximumFractionDigits: isZeroDecimal ? 0 : 2,
  }).format(amount);
}

export interface WhatsAppOrderPayload {
  storeName: string;
  whatsapp: string;
  currency: CurrencyCode;
  items: CartItem[];
  customerName: string;
  deliveryType: "pickup" | "delivery";
  address?: string;
  notes?: string;
}

export function buildWhatsAppOrderUrl(payload: WhatsAppOrderPayload): string {
  const digits = payload.whatsapp.replace(/\D/g, "");
  const total = payload.items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const lines: string[] = [
    `Hola *${payload.storeName}*, quiero hacer este pedido:`,
    "",
    ...payload.items.map(
      (item) =>
        `• ${item.quantity}x ${item.product.name} — ${formatPrice(
          item.product.price * item.quantity,
          payload.currency
        )}`
    ),
    "",
    `*Total:* ${formatPrice(total, payload.currency)}`,
    `*Cliente:* ${payload.customerName.trim()}`,
    `*Entrega:* ${
      payload.deliveryType === "delivery" ? "Domicilio" : "Recoger en tienda"
    }`,
  ];

  if (payload.deliveryType === "delivery" && payload.address?.trim()) {
    lines.push(`*Dirección:* ${payload.address.trim()}`);
  }

  if (payload.notes?.trim()) {
    lines.push(`*Notas:* ${payload.notes.trim()}`);
  }

  const message = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${digits}?text=${message}`;
}
