"use client";

import { useState } from "react";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/image";
import type { Product } from "@/types/database";

interface ProductFormSheetProps {
  userId: string;
  storeId: string;
  product: Product | null;
  onSaved: (product: Product, isNew: boolean) => void;
  onClose: () => void;
}

export function ProductFormSheet({
  userId,
  storeId,
  product,
  onSaved,
  onClose,
}: ProductFormSheetProps) {
  const isEditing = Boolean(product);

  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(
    product ? String(product.price) : ""
  );
  const [category, setCategory] = useState(product?.category ?? "General");
  const [description, setDescription] = useState(product?.description ?? "");
  const [imageUrl, setImageUrl] = useState(product?.image_url ?? "");
  const [isAvailable, setIsAvailable] = useState(
    product?.is_available ?? true
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generamos un ID estable para la ruta de Storage si es un producto nuevo
  const [draftId] = useState(
    () => product?.id ?? crypto.randomUUID()
  );

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploadingImage(true);
    try {
      const compressed = await compressImage(file, {
        maxSize: 1024,
        quality: 0.82,
      });
      const supabase = createClient();
      const path = `${userId}/products/${draftId}.webp`;

      const { error: uploadError } = await supabase.storage
        .from("store-assets")
        .upload(path, compressed, {
          contentType: compressed.type || "image/webp",
          upsert: true,
        });

      if (uploadError) {
        setError(`Error subiendo foto: ${uploadError.message}`);
        return;
      }

      const { data } = supabase.storage.from("store-assets").getPublicUrl(path);
      setImageUrl(`${data.publicUrl}?t=${Date.now()}`);
    } catch {
      setError("No se pudo procesar la foto del producto.");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError("Ingresa un precio válido mayor o igual a 0.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        store_id: storeId,
        name: name.trim(),
        description: description.trim() || null,
        price: parsedPrice,
        category: category.trim() || "General",
        image_url: imageUrl || null,
        is_available: isAvailable,
      };

      if (isEditing && product) {
        const { data, error: updateError } = await supabase
          .from("products")
          .update(payload)
          .eq("id", product.id)
          .select()
          .single();

        if (updateError) {
          setError(updateError.message);
          return;
        }
        onSaved(data as Product, false);
      } else {
        const { data, error: insertError } = await supabase
          .from("products")
          .insert({ id: draftId, ...payload })
          .select()
          .single();

        if (insertError) {
          setError(insertError.message);
          return;
        }
        onSaved(data as Product, true);
      }
    } catch {
      setError("No se pudo guardar el producto.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-dark/40 flex items-end sm:items-center justify-center">
      <div className="animate-sheet-enter w-full max-w-[390px] bg-surface rounded-t-[20px] sm:rounded-[16px] border border-outline p-5 max-h-[92vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-[18px] leading-[24px] font-bold text-slate-dark">
            {isEditing ? "Editar producto" : "Nuevo producto"}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Foto del producto */}
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-[12px] border border-outline bg-surface-subtle overflow-hidden flex items-center justify-center shrink-0">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageUrl}
                  alt="Vista previa"
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="w-6 h-6 text-slate-gray" />
              )}
            </div>
            <div className="flex-1">
              <label className="tap-feedback inline-flex items-center gap-2 rounded-[12px] border border-outline bg-surface px-3 py-2 text-[13px] font-semibold text-slate-dark cursor-pointer hover:bg-surface-subtle">
                {uploadingImage ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4 text-slate-gray" />
                )}
                {uploadingImage ? "Subiendo..." : "Subir foto"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>
              <p className="mt-1 text-[12px] text-slate-gray">
                Recomendado formato cuadrado.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-dark mb-1">
              Nombre del producto *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Torta de chocolate"
              className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-medium text-slate-dark mb-1">
                Precio *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="15000"
                className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark tabular-nums focus:outline-none focus:border-emerald-green"
              />
            </div>

            <div>
              <label className="block text-[13px] font-medium text-slate-dark mb-1">
                Categoría *
              </label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Postres"
                className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
              />
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-dark mb-1">
              Descripción breve
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ingredientes, tamaño o detalles..."
              className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green resize-none"
            />
          </div>

          <label className="flex items-center justify-between rounded-[12px] border border-outline px-3.5 py-3 cursor-pointer">
            <span className="text-[14px] font-medium text-slate-dark">
              Disponible para la venta
            </span>
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="w-4 h-4 accent-emerald-green"
            />
          </label>

          {error && (
            <div className="rounded-[12px] bg-danger-tint px-3.5 py-2.5 text-[13px] text-danger font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving || uploadingImage}
            className="tap-feedback w-full inline-flex items-center justify-center gap-2 rounded-[12px] bg-whatsapp-green text-white font-semibold text-[14px] py-3 px-4 disabled:opacity-60"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {isEditing ? "Guardar cambios" : "Agregar producto"}
          </button>
        </form>
      </div>
    </div>
  );
}
