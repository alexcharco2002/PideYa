"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  ImageIcon,
  LogOut,
  Pencil,
  Plus,
  Settings,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/format";
import { formatScheduleSummary, isStoreCurrentlyOpen } from "@/lib/schedule";
import { StoreSetupForm } from "./StoreSetupForm";
import { ProductFormSheet } from "./ProductFormSheet";
import type { Product, Store } from "@/types/database";

interface AdminDashboardProps {
  userId: string;
  userEmail: string;
  initialStore: Store | null;
  initialProducts: Product[];
}

export function AdminDashboard({
  userId,
  userEmail,
  initialStore,
  initialProducts,
}: AdminDashboardProps) {
  const router = useRouter();
  const [store, setStore] = useState<Store | null>(initialStore);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [copied, setCopied] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductSheet, setShowProductSheet] = useState(false);
  const [togglingStore, setTogglingStore] = useState(false);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  async function handleCopyLink() {
    if (!store) return;
    const url = `${window.location.origin}/${store.slug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleToggleStoreOpen() {
    if (!store || togglingStore) return;
    const nextOpen = !store.is_open;
    setTogglingStore(true);
    setStore({ ...store, is_open: nextOpen });

    const supabase = createClient();
    const { error } = await supabase
      .from("stores")
      .update({ is_open: nextOpen })
      .eq("id", store.id);

    if (error) {
      setStore({ ...store, is_open: !nextOpen });
    }
    setTogglingStore(false);
  }

  async function handleToggleProductAvailable(product: Product) {
    const nextAvailable = !product.is_available;
    setProducts((prev) =>
      prev.map((p) =>
        p.id === product.id ? { ...p, is_available: nextAvailable } : p
      )
    );

    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .update({ is_available: nextAvailable })
      .eq("id", product.id);

    if (error) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, is_available: !nextAvailable } : p
        )
      );
    }
  }

  async function handleDeleteProduct(product: Product) {
    const confirmed = window.confirm(
      `¿Eliminar "${product.name}" de tu catálogo?`
    );
    if (!confirmed) return;

    const supabase = createClient();
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    if (!error) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    }
  }

  // Estado inicial: el usuario aún no ha creado su tienda
  if (!store) {
    return (
      <main className="min-h-screen bg-background px-4 py-8">
        <div className="max-w-[390px] mx-auto">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[12px] text-slate-gray truncate">
              {userEmail}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="tap-feedback inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-gray hover:text-slate-dark"
            >
              <LogOut className="w-3.5 h-3.5" />
              Salir
            </button>
          </div>

          <div className="bg-surface border border-outline rounded-[16px] p-5 shadow-xs">
            <h1 className="font-display text-[20px] leading-[26px] font-bold text-slate-dark">
              Configura tu tienda
            </h1>
            <p className="mt-1 text-[13px] leading-[18px] text-slate-gray mb-5">
              Completa estos datos básicos para generar tu enlace público de
              catálogo.
            </p>
            <StoreSetupForm
              userId={userId}
              initialStore={null}
              onSaved={(created) => setStore(created)}
            />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background pb-24">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-surface border-b border-outline">
        <div className="max-w-[390px] mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-display text-[15px] font-bold text-slate-dark truncate">
              {store.name}
            </p>
            <p className="text-[12px] text-slate-gray truncate">
              /{store.slug}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              className="tap-feedback inline-flex items-center gap-1 rounded-[8px] border border-outline bg-surface px-2.5 py-1.5 text-[12px] font-semibold text-slate-dark hover:bg-surface-subtle"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-green" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-gray" />
                  Copiar
                </>
              )}
            </button>

            <Link
              href={`/${store.slug}`}
              target="_blank"
              className="tap-feedback inline-flex items-center gap-1 rounded-[8px] bg-emerald-tint px-2.5 py-1.5 text-[12px] font-semibold text-emerald-deep"
            >
              Ver tienda
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="tap-feedback p-1.5 rounded-[8px] text-slate-gray hover:text-slate-dark hover:bg-surface-subtle"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[390px] mx-auto px-4 pt-4 space-y-4">
        {/* Switch Tienda abierta / cerrada */}
        {(() => {
          const openBySchedule = isStoreCurrentlyOpen(store);
          const scheduleText = formatScheduleSummary(
            store.schedule,
            store.location_hours
          );
          return (
            <section className="bg-surface border border-outline rounded-[16px] p-4 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      openBySchedule
                        ? "bg-emerald-green"
                        : "bg-outline-strong"
                    }`}
                  />
                  <h2 className="font-display text-[15px] font-bold text-slate-dark">
                    {!store.is_open
                      ? "Tienda pausada manualmente"
                      : openBySchedule
                      ? "Tienda abierta"
                      : "Cerrada por horario"}
                  </h2>
                </div>
                <p className="mt-0.5 text-[12px] text-slate-gray">
                  {!store.is_open
                    ? "Activa el switch para volver a recibir pedidos."
                    : scheduleText ??
                      "Tus clientes pueden ver tu catálogo y pedir."}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={store.is_open}
                onClick={handleToggleStoreOpen}
                disabled={togglingStore}
                className={`tap-feedback relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors ${
                  store.is_open ? "bg-emerald-green" : "bg-outline-strong"
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-xs transition-transform ${
                    store.is_open ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </section>
          );
        })()}

        {/* Configuración rápida de tienda */}
        <section className="bg-surface border border-outline rounded-[16px] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowSettings((prev) => !prev)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-surface-subtle/50"
          >
            <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-slate-dark">
              <Settings className="w-4 h-4 text-slate-gray" />
              Configuración de tienda
            </span>
            {showSettings ? (
              <ChevronUp className="w-4 h-4 text-slate-gray" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-gray" />
            )}
          </button>

          {showSettings && (
            <div className="px-4 pb-4 pt-2 border-t border-outline">
              <StoreSetupForm
                userId={userId}
                initialStore={store}
                onSaved={(updated) => {
                  setStore(updated);
                  setShowSettings(false);
                }}
                onCancel={() => setShowSettings(false)}
              />
            </div>
          )}
        </section>

        {/* Listado de productos */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-[18px] leading-[24px] font-bold text-slate-dark">
              Productos
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-surface-subtle text-[12px] font-medium text-slate-gray tabular-nums">
              {products.length}
            </span>
          </div>

          {products.length === 0 ? (
            <div className="bg-surface border border-dashed border-outline-strong rounded-[16px] p-6 text-center">
              <p className="text-[14px] font-semibold text-slate-dark">
                Aún no tienes productos
              </p>
              <p className="mt-1 text-[13px] text-slate-gray">
                Toca el botón &ldquo;+ Nuevo producto&rdquo; para agregar el
                primero.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="bg-surface border border-outline rounded-[16px] p-3 flex gap-3"
                >
                  <div className="w-20 h-20 rounded-[12px] bg-surface-subtle border border-outline overflow-hidden shrink-0 flex items-center justify-center">
                    {product.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-5 h-5 text-slate-gray" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-[15px] leading-[20px] font-semibold text-slate-dark truncate">
                          {product.name}
                        </h3>
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            product.is_available
                              ? "bg-emerald-tint text-emerald-deep"
                              : "bg-danger-tint text-danger"
                          }`}
                        >
                          {product.is_available ? "Disponible" : "Agotado"}
                        </span>
                      </div>

                      <p className="mt-0.5 font-display text-[15px] font-bold text-slate-dark tabular-nums">
                        {formatPrice(product.price, store.currency)}
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleProductAvailable(product)}
                        className="tap-feedback text-[12px] font-medium text-slate-gray hover:text-slate-dark underline underline-offset-2"
                      >
                        {product.is_available
                          ? "Marcar agotado"
                          : "Marcar disponible"}
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setShowProductSheet(true);
                          }}
                          className="tap-feedback p-1.5 rounded-[8px] border border-outline text-slate-dark hover:bg-surface-subtle"
                          aria-label={`Editar ${product.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product)}
                          className="tap-feedback p-1.5 rounded-[8px] border border-outline text-danger hover:bg-danger-tint"
                          aria-label={`Eliminar ${product.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* FAB + Nuevo producto */}
      <div className="fixed bottom-5 left-0 right-0 z-20 pointer-events-none">
        <div className="max-w-[390px] mx-auto px-4 flex justify-end">
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setShowProductSheet(true);
            }}
            className="tap-feedback pointer-events-auto inline-flex items-center gap-2 rounded-full bg-emerald-deep text-white font-semibold text-[14px] px-5 py-3.5 shadow-lg hover:opacity-95"
          >
            <Plus className="w-4 h-4" />
            Nuevo producto
          </button>
        </div>
      </div>

      {/* Sheet crear / editar producto */}
      {showProductSheet && (
        <ProductFormSheet
          userId={userId}
          storeId={store.id}
          product={editingProduct}
          onSaved={(saved, isNew) => {
            if (isNew) {
              setProducts((prev) => [saved, ...prev]);
            } else {
              setProducts((prev) =>
                prev.map((p) => (p.id === saved.id ? saved : p))
              );
            }
            setShowProductSheet(false);
            setEditingProduct(null);
          }}
          onClose={() => {
            setShowProductSheet(false);
            setEditingProduct(null);
          }}
        />
      )}
    </main>
  );
}
