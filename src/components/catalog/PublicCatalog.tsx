"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  ImageIcon,
  MapPin,
  Minus,
  Plus,
  Search,
  Share2,
  ShoppingBag,
  Store as StoreIcon,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/format";
import { formatScheduleSummary, isStoreCurrentlyOpen } from "@/lib/schedule";
import { CheckoutDrawer } from "./CheckoutDrawer";
import type { CartItem, Product, Store } from "@/types/database";

interface PublicCatalogProps {
  store: Store;
  products: Product[];
}

const CART_EVENT = "pideya-cart-change";

function subscribeToCart(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CART_EVENT, callback);
  };
}

export function PublicCatalog({ store, products }: PublicCatalogProps) {
  const storageKey = `pideya_cart_${store.slug}`;

  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);
  const [shared, setShared] = useState(false);

  const rawCart = useSyncExternalStore(
    subscribeToCart,
    () => window.localStorage.getItem(storageKey) ?? "{}",
    () => "{}"
  );

  const cartQuantities: Record<string, number> = useMemo(() => {
    try {
      const parsed = JSON.parse(rawCart) as Record<string, number>;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }, [rawCart]);

  function saveCart(next: Record<string, number>) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      window.dispatchEvent(new Event(CART_EVENT));
    } catch {
      // Ignorar errores de cuota
    }
  }

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category.trim() || "General"))
    );
    return ["Todos", ...unique];
  }, [products]);

  const visibleProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory =
        selectedCategory === "Todos" ||
        (p.category.trim() || "General") === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        p.name.toLowerCase().includes(query) ||
        (p.description?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [products, selectedCategory, searchQuery]);

  const cartItems: CartItem[] = useMemo(() => {
    const productMap = new Map(products.map((p) => [p.id, p]));
    return Object.entries(cartQuantities)
      .filter(([, qty]) => qty > 0)
      .map(([id, quantity]) => {
        const product = productMap.get(id);
        if (!product || !product.is_available) return null;
        return { product, quantity };
      })
      .filter((item): item is CartItem => item !== null);
  }, [cartQuantities, products]);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const isOpenNow = isStoreCurrentlyOpen(store);
  const scheduleSummary = formatScheduleSummary(
    store.schedule,
    store.location ? null : store.location_hours
  );
  const displayLocation = store.location || (!store.schedule ? store.location_hours : null);

  function updateQuantity(productId: string, delta: number) {
    const current = cartQuantities[productId] ?? 0;
    const nextQty = Math.max(0, current + delta);
    const next = { ...cartQuantities };
    if (nextQty === 0) {
      delete next[productId];
    } else {
      next[productId] = nextQty;
    }
    saveCart(next);
  }

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: store.name,
          text: store.description ?? `Mira el catálogo de ${store.name}`,
          url,
        });
        return;
      } catch {
        // Si cancela o falla, intentamos copiar
      }
    }
    await navigator.clipboard.writeText(url);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  }

  return (
    <main className="min-h-screen bg-background pb-28">
      <div className="max-w-[390px] mx-auto">
        {/* Header de la tienda */}
        <header className="bg-surface border-b border-outline px-4 pt-5 pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-14 h-14 rounded-full border border-outline bg-surface-subtle overflow-hidden flex items-center justify-center shrink-0">
                {store.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={store.logo_url}
                    alt={store.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <StoreIcon className="w-6 h-6 text-slate-gray" />
                )}
              </div>

              <div className="min-w-0">
                <h1 className="font-display text-[20px] leading-[26px] font-bold text-slate-dark truncate">
                  {store.name}
                </h1>
                <div
                  className={`mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium ${
                    isOpenNow
                      ? "bg-emerald-tint text-emerald-deep"
                      : "bg-danger-tint text-danger"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isOpenNow ? "bg-emerald-green" : "bg-danger"
                    }`}
                  />
                  <span>{isOpenNow ? "Abierto ahora" : "Cerrado"}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Compartir tienda"
              className="tap-feedback shrink-0 inline-flex items-center gap-1 rounded-full border border-outline bg-surface px-3 py-1.5 text-[12px] font-semibold text-slate-dark hover:bg-surface-subtle"
            >
              {shared ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-green" />
                  Copiado
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-gray" />
                  Compartir
                </>
              )}
            </button>
          </div>

          {store.description && (
            <p className="mt-3 text-[13px] leading-[18px] text-slate-gray">
              {store.description}
            </p>
          )}

          {(displayLocation || scheduleSummary) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {displayLocation && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-subtle text-[12px] font-medium text-slate-dark">
                  <MapPin className="w-3.5 h-3.5 text-slate-gray shrink-0" />
                  <span className="truncate">{displayLocation}</span>
                </div>
              )}
              {scheduleSummary && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-subtle text-[12px] font-medium text-slate-dark">
                  <Clock className="w-3.5 h-3.5 text-slate-gray shrink-0" />
                  <span className="truncate">{scheduleSummary}</span>
                </div>
              )}
            </div>
          )}

          {!isOpenNow && (
            <div className="mt-3 rounded-[12px] bg-danger-tint px-3.5 py-2.5 text-[13px] font-medium text-danger">
              Esta tienda está cerrada por el momento. Puedes explorar el menú.
            </div>
          )}
        </header>

        {/* Barra sticky de búsqueda y categorías */}
        {products.length > 0 && (
          <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-xs border-b border-outline/60 px-4 py-2.5 space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-gray absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar producto..."
                className="w-full rounded-full border border-outline bg-surface pl-9 pr-8 py-2 text-[13px] text-slate-dark placeholder:text-slate-gray/70 focus:outline-none focus:border-emerald-green"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-gray hover:text-slate-dark"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {categories.length > 1 && (
              <nav className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                {categories.map((cat) => {
                  const active = cat === selectedCategory;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`tap-feedback shrink-0 px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-colors ${
                        active
                          ? "bg-slate-dark text-white"
                          : "bg-surface border border-outline text-slate-gray hover:text-slate-dark"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </nav>
            )}
          </div>
        )}

        {/* Grilla de productos (2 columnas) */}
        <section className="px-4 pt-4">
          {visibleProducts.length === 0 ? (
            <div className="bg-surface border border-outline rounded-[16px] p-8 text-center">
              <ShoppingBag className="w-8 h-8 text-slate-gray mx-auto mb-2" />
              <p className="text-[14px] font-semibold text-slate-dark">
                No hay productos en esta categoría
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {visibleProducts.map((product) => {
                const qty = cartQuantities[product.id] ?? 0;
                const canOrder = isOpenNow && product.is_available;

                return (
                  <article
                    key={product.id}
                    className="bg-surface border border-outline rounded-[16px] overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-square bg-surface-subtle flex items-center justify-center overflow-hidden">
                      {product.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className={`w-full h-full object-cover ${
                            !product.is_available ? "opacity-50 grayscale" : ""
                          }`}
                        />
                      ) : (
                        <ImageIcon className="w-7 h-7 text-slate-gray/60" />
                      )}

                      {!product.is_available && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-danger-tint text-danger text-[11px] font-semibold">
                          Agotado
                        </span>
                      )}
                    </div>

                    <div className="p-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h2 className="font-display text-[15px] leading-[20px] font-semibold text-slate-dark line-clamp-2">
                          {product.name}
                        </h2>
                        {product.description && (
                          <p className="mt-1 text-[12px] leading-[16px] text-slate-gray line-clamp-2">
                            {product.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="font-display text-[16px] leading-[20px] font-bold text-slate-dark tabular-nums">
                          {formatPrice(product.price, store.currency)}
                        </span>

                        {canOrder && (
                          <>
                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={() => updateQuantity(product.id, 1)}
                                aria-label={`Agregar ${product.name}`}
                                className="tap-feedback w-8 h-8 rounded-full bg-slate-dark text-white flex items-center justify-center shadow-xs hover:opacity-90"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            ) : (
                              <div className="flex items-center gap-1.5 bg-surface-subtle border border-outline rounded-full px-1 py-0.5">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(product.id, -1)}
                                  aria-label={`Quitar ${product.name}`}
                                  className="tap-feedback w-6 h-6 rounded-full bg-surface flex items-center justify-center text-slate-dark"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="min-w-[14px] text-center text-[12px] font-bold text-slate-dark tabular-nums">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(product.id, 1)}
                                  aria-label={`Sumar ${product.name}`}
                                  className="tap-feedback w-6 h-6 rounded-full bg-slate-dark text-white flex items-center justify-center"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Barra inferior fija con resumen del carrito */}
      {totalItems > 0 && isOpenNow && (
        <div className="fixed bottom-4 left-0 right-0 z-30 px-4 pointer-events-none">
          <div className="max-w-[390px] mx-auto pointer-events-auto">
            <button
              type="button"
              onClick={() => setShowCheckout(true)}
              className="tap-feedback w-full rounded-[16px] bg-slate-dark text-white px-4 py-3.5 shadow-xl flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-emerald-green text-white text-[13px] font-bold flex items-center justify-center tabular-nums">
                  {totalItems}
                </span>
                <span className="font-display text-[15px] font-bold tabular-nums">
                  {formatPrice(totalAmount, store.currency)}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-emerald-tint">
                Ver pedido
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Drawer de Checkout */}
      {showCheckout && (
        <CheckoutDrawer
          store={store}
          items={cartItems}
          onUpdateQty={updateQuantity}
          onClearCart={() => saveCart({})}
          onClose={() => setShowCheckout(false)}
        />
      )}
    </main>
  );
}
