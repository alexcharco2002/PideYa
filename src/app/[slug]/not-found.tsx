import Link from "next/link";
import { Store } from "lucide-react";

export default function StoreNotFound() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-[390px] bg-surface border border-outline rounded-[16px] p-6 text-center shadow-xs">
        <div className="w-12 h-12 rounded-full bg-surface-subtle flex items-center justify-center mx-auto mb-3 text-slate-gray">
          <Store className="w-6 h-6" />
        </div>
        <h1 className="font-display text-[20px] font-bold text-slate-dark">
          Tienda no encontrada
        </h1>
        <p className="mt-2 text-[14px] text-slate-gray">
          Revisa que el enlace esté bien escrito o crea tu propia tienda gratis
          en PideYa.
        </p>
        <Link
          href="/"
          className="tap-feedback mt-5 inline-flex items-center justify-center rounded-[12px] bg-whatsapp-green text-white font-semibold text-[14px] px-5 py-3 w-full"
        >
          Ir al inicio
        </Link>
      </div>
    </main>
  );
}
