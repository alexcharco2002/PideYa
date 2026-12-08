"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Loader2, Store } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "login" | "signup" | "forgot";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
          }
        );

        if (resetError) {
          setError(resetError.message);
          return;
        }

        setNotice(
          "Te enviamos un enlace a tu correo para restablecer tu contraseña."
        );
        return;
      }

      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) {
          setError(
            signInError.message.includes("Invalid login credentials")
              ? "Correo o contraseña incorrectos."
              : signInError.message
          );
          return;
        }

        router.push("/admin");
        router.refresh();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        if (data.session) {
          router.push("/admin");
          router.refresh();
        } else {
          setNotice(
            "¡Cuenta creada! Revisa tu correo para confirmar tu cuenta e iniciar sesión."
          );
        }
      }
    } catch {
      setError("Ocurrió un error inesperado. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-[390px]">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-gray hover:text-slate-dark mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Link>

        <div className="bg-surface border border-outline rounded-[16px] p-6 shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-full bg-emerald-tint flex items-center justify-center text-emerald-deep">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-[20px] leading-[26px] font-bold text-slate-dark">
                PideYa
              </h1>
              <p className="text-[12px] leading-[16px] text-slate-gray">
                Administra tu catálogo digital
              </p>
            </div>
          </div>

          {mode !== "forgot" ? (
            <div className="grid grid-cols-2 gap-1 p-1 bg-surface-subtle rounded-[12px] mt-5 mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setNotice(null);
                }}
                className={`tap-feedback py-2 text-[13px] font-semibold rounded-[8px] ${
                  mode === "login"
                    ? "bg-surface text-slate-dark shadow-xs"
                    : "text-slate-gray hover:text-slate-dark"
                }`}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError(null);
                  setNotice(null);
                }}
                className={`tap-feedback py-2 text-[13px] font-semibold rounded-[8px] ${
                  mode === "signup"
                    ? "bg-surface text-slate-dark shadow-xs"
                    : "text-slate-gray hover:text-slate-dark"
                }`}
              >
                Crear cuenta
              </button>
            </div>
          ) : (
            <div className="mt-5 mb-4">
              <h2 className="font-display text-[16px] font-bold text-slate-dark">
                Recuperar contraseña
              </h2>
              <p className="mt-1 text-[13px] text-slate-gray">
                Ingresa tu correo y te enviaremos un enlace para crear una nueva
                contraseña.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-[13px] font-medium text-slate-dark mb-1.5"
              >
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@negocio.com"
                className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 text-[14px] text-slate-dark placeholder:text-slate-gray/60 focus:outline-none focus:border-emerald-green"
              />
            </div>

            {mode !== "forgot" && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="password"
                    className="block text-[13px] font-medium text-slate-dark"
                  >
                    Contraseña
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("forgot");
                        setError(null);
                        setNotice(null);
                      }}
                      className="text-[12px] font-medium text-emerald-deep hover:underline"
                    >
                      ¿Olvidaste tu contraseña?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full rounded-[12px] border border-outline bg-surface px-3.5 py-2.5 pr-10 text-[14px] text-slate-dark placeholder:text-slate-gray/60 focus:outline-none focus:border-emerald-green"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-gray hover:text-slate-dark"
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-[12px] bg-danger-tint px-3.5 py-2.5 text-[13px] text-danger font-medium">
                {error}
              </div>
            )}

            {notice && (
              <div className="rounded-[12px] bg-emerald-tint px-3.5 py-2.5 text-[13px] text-emerald-deep font-medium">
                {notice}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="tap-feedback w-full inline-flex items-center justify-center gap-2 rounded-[12px] bg-whatsapp-green text-white font-semibold text-[14px] py-3 px-4 disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {mode === "forgot"
                ? "Enviar enlace de recuperación"
                : mode === "login"
                ? "Entrar a mi panel"
                : "Crear mi tienda gratis"}
            </button>

            {mode === "forgot" && (
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setNotice(null);
                }}
                className="w-full text-center text-[13px] font-medium text-slate-gray hover:text-slate-dark"
              >
                Volver a iniciar sesión
              </button>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}
