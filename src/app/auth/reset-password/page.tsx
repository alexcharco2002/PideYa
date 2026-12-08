"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("No se pudo actualizar tu contraseña. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-[390px] bg-surface border border-outline rounded-[16px] p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-full bg-emerald-tint flex items-center justify-center text-emerald-deep">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-display text-[18px] font-bold text-slate-dark">
              Nueva contraseña
            </h1>
            <p className="text-[12px] text-slate-gray">
              Elige una contraseña segura para tu cuenta
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-slate-dark mb-1.5">
              Nueva contraseña
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-slate-dark mb-1.5">
              Confirmar contraseña
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repite tu contraseña"
              className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark focus:outline-none focus:border-emerald-green"
            />
          </div>

          {error && (
            <div className="rounded-[12px] bg-danger-tint px-3.5 py-2.5 text-[13px] text-danger font-medium">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="tap-feedback w-full inline-flex items-center justify-center gap-2 rounded-[12px] bg-whatsapp-green text-white font-semibold text-[14px] py-3 px-4 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Guardar nueva contraseña
          </button>
        </form>
      </div>
    </main>
  );
}
