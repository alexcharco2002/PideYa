"use client";

import { useState } from "react";
import { MessageCircle, Minus, Plus, Store as StoreIcon, Truck, X } from "lucide-react";
import { buildWhatsAppOrderUrl, formatPrice } from "@/lib/format";
import type { CartItem, Store } from "@/types/database";

interface CheckoutDrawerProps {
  store: Store;
  items: CartItem[];
  onUpdateQty: (productId: string, delta: number) => void;
  onClearCart: () => void;
  onClose: () => void;
}

export function CheckoutDrawer({
  store,
  items,
  onUpdateQty,
  onClearCart,
  onClose,
}: CheckoutDrawerProps) {
  const [deliveryType, setDeliveryType] = useState<"pickup" | "delivery">(
    "delivery"
  );
  const [customerName, setCustomerName] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!customerName.trim()) {
      setError("Por favor ingresa tu nombre.");
      return;
    }

    if (deliveryType === "delivery" && !address.trim()) {
      setError("Por favor ingresa la dirección de entrega.");
      return;
    }

    const url = buildWhatsAppOrderUrl({
      storeName: store.name,
      whatsapp: store.whatsapp,
      currency: store.currency,
      items,
      customerName,
      deliveryType,
      address,
      notes,
    });

    window.open(url, "_blank", "noopener,noreferrer");
    onClearCart();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-dark/45 flex items-end sm:items-center justify-center">
      <div className="animate-sheet-enter w-full max-w-[390px] bg-surface rounded-t-[20px] sm:rounded-[16px] border border-outline max-h-[92vh] flex flex-col shadow-xl">
        {/* Header del Drawer */}
        <div className="px-5 py-4 border-b border-outline flex items-center justify-between shrink-0">
          <h2 className="font-display text-[18px] leading-[24px] font-bold text-slate-dark">
            Tu pedido
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="tap-feedback w-8 h-8 rounded-full bg-surface-subtle flex items-center justify-center text-slate-gray hover:text-slate-dark"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Contenido scrolleable */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-5 py-4 space-y-5"
        >
          {/* Lista de ítems */}
          <div className="space-y-3">
            {items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex items-center justify-between gap-3 py-1"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold text-slate-dark truncate">
                    {product.name}
                  </p>
                  <p className="text-[13px] text-slate-gray tabular-nums">
                    {formatPrice(product.price * quantity, store.currency)}
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-surface-subtle rounded-full px-1.5 py-1 border border-outline shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(product.id, -1)}
                    className="tap-feedback w-6 h-6 rounded-full bg-surface flex items-center justify-center text-slate-dark shadow-2xs"
                    aria-label={`Quitar ${product.name}`}
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="min-w-[18px] text-center text-[13px] font-bold text-slate-dark tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(product.id, 1)}
                    className="tap-feedback w-6 h-6 rounded-full bg-surface flex items-center justify-center text-slate-dark shadow-2xs"
                    aria-label={`Agregar ${product.name}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <hr className="border-outline" />

          {/* Selector segmentado: Recoger en tienda vs Domicilio */}
          <div>
            <p className="text-[13px] font-medium text-slate-dark mb-2">
              ¿Cómo deseas recibirlo?
            </p>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-surface-subtle rounded-[12px]">
              <button
                type="button"
                onClick={() => setDeliveryType("delivery")}
                className={`tap-feedback inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[8px] text-[13px] font-semibold ${
                  deliveryType === "delivery"
                    ? "bg-surface text-slate-dark shadow-xs"
                    : "text-slate-gray hover:text-slate-dark"
                }`}
              >
                <Truck className="w-4 h-4" />
                Domicilio
              </button>
              <button
                type="button"
                onClick={() => setDeliveryType("pickup")}
                className={`tap-feedback inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[8px] text-[13px] font-semibold ${
                  deliveryType === "pickup"
                    ? "bg-surface text-slate-dark shadow-xs"
                    : "text-slate-gray hover:text-slate-dark"
                }`}
              >
                <StoreIcon className="w-4 h-4" />
                Recoger
              </button>
            </div>
          </div>

          {/* Formulario cliente */}
          <div className="space-y-3">
            <div>
              <label className="block text-[13px] font-medium text-slate-dark mb-1">
                Tu nombre *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej. María Gómez"
                className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
              />
            </div>

            {deliveryType === "delivery" && (
              <div>
                <label className="block text-[13px] font-medium text-slate-dark mb-1">
                  Dirección de entrega *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Calle, número, apto o referencia"
                  className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
                />
              </div>
            )}

            <div>
              <label className="block text-[13px] font-medium text-slate-dark mb-1">
                Notas adicionales (opcional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Sin salsas, pago por transferencia..."
                className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green resize-none"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-[12px] bg-danger-tint px-3.5 py-2.5 text-[13px] text-danger font-medium">
              {error}
            </div>
          )}

          {/* CTA WhatsApp */}
          <div className="pt-1 pb-2">
            <button
              type="submit"
              className="tap-feedback w-full inline-flex items-center justify-center gap-2 rounded-[12px] bg-whatsapp-green text-white font-bold text-[15px] py-3.5 px-4 shadow-sm hover:opacity-95 tabular-nums"
            >
              <MessageCircle className="w-5 h-5" />
              Pedir por WhatsApp • {formatPrice(total, store.currency)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
