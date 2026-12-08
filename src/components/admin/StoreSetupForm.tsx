"use client";

import { useState } from "react";
import { Loader2, Upload, Store as StoreIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/image";
import { normalizeSlug, validateSlug } from "@/lib/slugs";
import {
  DAYS_OF_WEEK,
  DEFAULT_SCHEDULE,
  STORE_TIMEZONES,
  formatScheduleSummary,
  validateSchedule,
} from "@/lib/schedule";
import type { CurrencyCode, Store, StoreSchedule } from "@/types/database";

const CURRENCIES: { code: CurrencyCode; label: string }[] = [
  { code: "COP", label: "COP ($ Peso colombiano)" },
  { code: "MXN", label: "MXN ($ Peso mexicano)" },
  { code: "USD", label: "USD ($ Dólar)" },
  { code: "EUR", label: "EUR (€ Euro)" },
  { code: "PEN", label: "PEN (S/ Sol peruano)" },
  { code: "CLP", label: "CLP ($ Peso chileno)" },
  { code: "ARS", label: "ARS ($ Peso argentino)" },
];

interface StoreSetupFormProps {
  userId: string;
  initialStore: Store | null;
  onSaved: (store: Store) => void;
  onCancel?: () => void;
}

export function StoreSetupForm({
  userId,
  initialStore,
  onSaved,
  onCancel,
}: StoreSetupFormProps) {
  const isEditing = Boolean(initialStore);

  const [name, setName] = useState(initialStore?.name ?? "");
  const [slug, setSlug] = useState(initialStore?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [whatsapp, setWhatsapp] = useState(initialStore?.whatsapp ?? "");
  const [currency, setCurrency] = useState<CurrencyCode>(
    initialStore?.currency ?? "COP"
  );
  const [description, setDescription] = useState(
    initialStore?.description ?? ""
  );
  const [location, setLocation] = useState(
    initialStore?.location ?? initialStore?.location_hours ?? ""
  );
  const [schedule, setSchedule] = useState<StoreSchedule>(
    initialStore?.schedule ?? DEFAULT_SCHEDULE
  );
  const [logoUrl, setLogoUrl] = useState(initialStore?.logo_url ?? "");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) {
      setSlug(normalizeSlug(value));
    }
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploadingLogo(true);
    try {
      const compressed = await compressImage(file, {
        maxSize: 512,
        quality: 0.85,
      });
      const supabase = createClient();
      const path = `${userId}/logo.webp`;

      const { error: uploadError } = await supabase.storage
        .from("store-assets")
        .upload(path, compressed, {
          contentType: compressed.type || "image/webp",
          upsert: true,
        });

      if (uploadError) {
        setError(`Error subiendo logo: ${uploadError.message}`);
        return;
      }

      const { data } = supabase.storage.from("store-assets").getPublicUrl(path);
      setLogoUrl(`${data.publicUrl}?t=${Date.now()}`);
    } catch {
      setError("No se pudo procesar la imagen del logo.");
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanSlug = normalizeSlug(slug);
    const slugCheck = validateSlug(cleanSlug);
    if (!slugCheck.valid) {
      setError(slugCheck.error ?? "Slug inválido.");
      return;
    }

    const cleanWhatsapp = whatsapp.replace(/\D/g, "");
    if (cleanWhatsapp.length < 8) {
      setError(
        "Ingresa un número de WhatsApp válido con código de país (ej. 573001234567)."
      );
      return;
    }

    const scheduleCheck = validateSchedule(schedule);
    if (!scheduleCheck.valid) {
      setError(scheduleCheck.error ?? "Horario inválido.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const summarySchedule = formatScheduleSummary(schedule);
      const cleanLocation = location.trim() || null;
      const payload = {
        owner_id: userId,
        name: name.trim(),
        slug: cleanSlug,
        whatsapp: cleanWhatsapp,
        currency,
        description: description.trim() || null,
        location: cleanLocation,
        schedule,
        location_hours: [cleanLocation, summarySchedule]
          .filter(Boolean)
          .join(" • ") || null,
        logo_url: logoUrl || null,
      };

      if (initialStore) {
        const { data, error: updateError } = await supabase
          .from("stores")
          .update(payload)
          .eq("id", initialStore.id)
          .select()
          .single();

        if (updateError) {
          setError(
            updateError.code === "23505"
              ? "Ese enlace ya está en uso por otra tienda. Prueba con otro."
              : updateError.message
          );
          return;
        }
        onSaved(data as Store);
      } else {
        const { data, error: insertError } = await supabase
          .from("stores")
          .insert({ ...payload, is_open: true })
          .select()
          .single();

        if (insertError) {
          setError(
            insertError.code === "23505"
              ? "Ese enlace ya está en uso por otra tienda. Prueba con otro."
              : insertError.message
          );
          return;
        }
        onSaved(data as Store);
      }
    } catch {
      setError("No se pudo guardar la tienda. Intenta de nuevo.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Logo */}
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full border border-outline bg-surface-subtle overflow-hidden flex items-center justify-center shrink-0">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt="Logo de la tienda"
              className="w-full h-full object-cover"
            />
          ) : (
            <StoreIcon className="w-6 h-6 text-slate-gray" />
          )}
        </div>
        <div className="flex-1">
          <label className="tap-feedback inline-flex items-center gap-2 rounded-[12px] border border-outline bg-surface px-3 py-2 text-[13px] font-semibold text-slate-dark cursor-pointer hover:bg-surface-subtle">
            {uploadingLogo ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 text-slate-gray" />
            )}
            {uploadingLogo ? "Subiendo..." : "Subir logo"}
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              disabled={uploadingLogo}
              className="hidden"
            />
          </label>
          <p className="mt-1 text-[12px] text-slate-gray">
            Opcional. Se comprime automáticamente.
          </p>
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-medium text-slate-dark mb-1">
          Nombre del negocio *
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Ej. Dulces Ana"
          className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
        />
      </div>

      <div>
        <label className="block text-[13px] font-medium text-slate-dark mb-1">
          Enlace público (slug) *
        </label>
        <div className="flex items-center rounded-[12px] border border-outline bg-surface overflow-hidden focus-within:border-emerald-green">
          <span className="px-3 py-2.5 bg-surface-subtle text-[13px] text-slate-gray border-r border-outline select-none">
            pideya.app/
          </span>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(normalizeSlug(e.target.value));
            }}
            placeholder="dulces-ana"
            className="w-full px-3 py-2.5 text-[14px] text-slate-dark focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[13px] font-medium text-slate-dark mb-1">
            WhatsApp (con código país) *
          </label>
          <input
            type="tel"
            required
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="573001234567"
            className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-slate-dark mb-1">
            Moneda *
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full rounded-[12px] border border-outline bg-surface px-3 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-[13px] font-medium text-slate-dark mb-1">
          Descripción corta
        </label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Postres artesanales hechos cada mañana"
          className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
        />
      </div>

      <div>
        <label className="block text-[13px] font-medium text-slate-dark mb-1">
          Ubicación
        </label>
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Ej. Chapinero, Bogotá"
          className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
        />
      </div>

      {/* Horario estructurado */}
      <div className="rounded-[12px] border border-outline bg-background/60 p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-semibold text-slate-dark">
            Horario de atención
          </span>
          <span className="text-[11px] font-medium text-slate-gray">
            Controla el estado abierto/cerrado
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-surface-subtle rounded-[10px]">
          <button
            type="button"
            onClick={() =>
              setSchedule((prev) => ({ ...prev, mode: "always_open" }))
            }
            className={`tap-feedback py-2 px-2 rounded-[8px] text-[12px] font-semibold ${
              schedule.mode === "always_open"
                ? "bg-surface text-slate-dark shadow-xs"
                : "text-slate-gray hover:text-slate-dark"
            }`}
          >
            Abierto 24h / 7 días
          </button>
          <button
            type="button"
            onClick={() =>
              setSchedule((prev) => ({ ...prev, mode: "custom" }))
            }
            className={`tap-feedback py-2 px-2 rounded-[8px] text-[12px] font-semibold ${
              schedule.mode === "custom"
                ? "bg-surface text-slate-dark shadow-xs"
                : "text-slate-gray hover:text-slate-dark"
            }`}
          >
            Horario específico
          </button>
        </div>

        {schedule.mode === "always_open" ? (
          <p className="text-[12px] text-emerald-deep bg-emerald-tint rounded-[8px] px-3 py-2 font-medium">
            Tu tienda aparecerá abierta las 24 horas, todos los días (mientras
            no la pauses manualmente).
          </p>
        ) : (
          <div className="space-y-3">
            <div>
              <span className="block text-[12px] font-medium text-slate-dark mb-1.5">
                Días que abres
              </span>
              <div className="flex flex-wrap gap-1.5">
                {DAYS_OF_WEEK.map((day) => {
                  const active = schedule.days.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() =>
                        setSchedule((prev) => ({
                          ...prev,
                          days: active
                            ? prev.days.filter((d) => d !== day.value)
                            : [...prev.days, day.value],
                        }))
                      }
                      className={`tap-feedback px-2.5 py-1.5 rounded-full text-[12px] font-semibold border ${
                        active
                          ? "bg-slate-dark text-white border-slate-dark"
                          : "bg-surface text-slate-gray border-outline hover:text-slate-dark"
                      }`}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[12px] font-medium text-slate-dark mb-1">
                  Abre
                </label>
                <input
                  type="time"
                  value={schedule.openTime}
                  onChange={(e) =>
                    setSchedule((prev) => ({
                      ...prev,
                      openTime: e.target.value,
                    }))
                  }
                  className="w-full rounded-[10px] border border-outline bg-surface px-3 py-2 text-[13px] text-slate-dark tabular-nums focus:outline-none focus:border-emerald-green"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-slate-dark mb-1">
                  Cierra
                </label>
                <input
                  type="time"
                  value={schedule.closeTime}
                  onChange={(e) =>
                    setSchedule((prev) => ({
                      ...prev,
                      closeTime: e.target.value,
                    }))
                  }
                  className="w-full rounded-[10px] border border-outline bg-surface px-3 py-2 text-[13px] text-slate-dark tabular-nums focus:outline-none focus:border-emerald-green"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-slate-dark mb-1">
                Zona horaria
              </label>
              <select
                value={schedule.timezone}
                onChange={(e) =>
                  setSchedule((prev) => ({
                    ...prev,
                    timezone: e.target.value,
                  }))
                }
                className="w-full rounded-[10px] border border-outline bg-surface px-3 py-2 text-[13px] text-slate-dark focus:outline-none focus:border-emerald-green"
              >
                {STORE_TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-[12px] bg-danger-tint px-3.5 py-2.5 text-[13px] text-danger font-medium">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="tap-feedback flex-1 rounded-[12px] border border-outline bg-surface py-3 px-4 text-[14px] font-semibold text-slate-dark hover:bg-surface-subtle"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={saving || uploadingLogo}
          className="tap-feedback flex-1 inline-flex items-center justify-center gap-2 rounded-[12px] bg-whatsapp-green text-white font-semibold text-[14px] py-3 px-4 disabled:opacity-60"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {isEditing ? "Guardar cambios" : "Crear mi tienda"}
        </button>
      </div>
    </form>
  );
}
