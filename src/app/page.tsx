import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Smartphone,
  Store,
  Zap,
} from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Top Bar */}
      <header className="w-full border-b border-outline bg-surface">
        <div className="max-w-[390px] sm:max-w-2xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-tint flex items-center justify-center text-emerald-deep">
              <Store className="w-4 h-4" />
            </div>
            <span className="font-display text-[18px] font-extrabold text-slate-dark tracking-tight">
              PideYa
            </span>
          </div>

          <Link
            href="/login"
            className="tap-feedback rounded-full border border-outline bg-surface px-3.5 py-1.5 text-[13px] font-semibold text-slate-dark hover:bg-surface-subtle"
          >
            Entrar
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 px-4 py-10">
        <div className="max-w-[390px] sm:max-w-lg mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-tint text-emerald-deep text-[12px] font-semibold mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-green" />
            Catálogo digital + WhatsApp
          </div>

          <h1 className="font-display text-[28px] leading-[34px] sm:text-[34px] sm:leading-[40px] font-extrabold text-slate-dark tracking-tight">
            Tu catálogo en minutos, tus pedidos directo a WhatsApp.
          </h1>

          <p className="mt-3 text-[15px] leading-[22px] text-slate-gray">
            Crea un enlace propio para tu negocio, sube tus productos desde el
            celular y recibe pedidos ordenados en tu WhatsApp, sin comisiones ni
            pasarelas complicadas.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <Link
              href="/login"
              className="tap-feedback flex-1 inline-flex items-center justify-center gap-2 rounded-[12px] bg-whatsapp-green text-white font-semibold text-[15px] py-3.5 px-5 shadow-xs hover:opacity-95"
            >
              Crear mi tienda gratis
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/demo"
              className="tap-feedback flex-1 inline-flex items-center justify-center gap-2 rounded-[12px] bg-surface border border-outline text-slate-dark font-semibold text-[15px] py-3.5 px-5 hover:bg-surface-subtle"
            >
              <MessageCircle className="w-4 h-4 text-emerald-green" />
              Ver tienda demo
            </Link>
          </div>

          {/* 3 Beneficios clave */}
          <div className="mt-10 grid grid-cols-1 gap-3">
            <div className="bg-surface border border-outline rounded-[16px] p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-[10px] bg-emerald-tint text-emerald-deep flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-[15px] font-bold text-slate-dark">
                  Listo en 3 minutos
                </h2>
                <p className="mt-0.5 text-[13px] leading-[18px] text-slate-gray">
                  Regístrate, elige tu enlace (ej. pideya.app/tu-tienda) y
                  agrega tus primeros productos al instante.
                </p>
              </div>
            </div>

            <div className="bg-surface border border-outline rounded-[16px] p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-[10px] bg-emerald-tint text-emerald-deep flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-[15px] font-bold text-slate-dark">
                  Sin registro para tus clientes
                </h2>
                <p className="mt-0.5 text-[13px] leading-[18px] text-slate-gray">
                  Tus clientes arman su carrito desde el celular y envían el
                  pedido con un toque.
                </p>
              </div>
            </div>

            <div className="bg-surface border border-outline rounded-[16px] p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-[10px] bg-emerald-tint text-emerald-deep flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-[15px] font-bold text-slate-dark">
                  Cero comisiones por venta
                </h2>
                <p className="mt-0.5 text-[13px] leading-[18px] text-slate-gray">
                  El pedido llega estructurado directo a tu WhatsApp con nombre,
                  dirección, notas y total.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="py-5 px-4 text-center text-[12px] text-slate-gray">
        PideYa • Catálogos digitales mobile-first
      </footer>
    </main>
  );
}
