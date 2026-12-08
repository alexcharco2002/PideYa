import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "PideYa — Tu catálogo en minutos, tus pedidos directo a WhatsApp",
  description:
    "Crea tu catálogo digital mobile-first en minutos y recibe pedidos estructurados directo en tu WhatsApp, sin comisiones.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-slate-dark font-sans flex flex-col">
        {children}
      </body>
    </html>
  );
}
