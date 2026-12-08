import type { Metadata } from "next";
import { PublicCatalog } from "@/components/catalog/PublicCatalog";
import type { Product, Store } from "@/types/database";

export const metadata: Metadata = {
  title: "Dulces Ana (Demo) — PideYa",
  description:
    "Explora una tienda de ejemplo en PideYa y prueba el carrito con envío directo a WhatsApp.",
};

const DEMO_STORE: Store = {
  id: "demo-store",
  owner_id: "demo-owner",
  name: "Dulces Ana (Demo)",
  slug: "demo",
  whatsapp: "573001234567",
  currency: "USD",
  description: "Postres artesanales hechos cada mañana con ingredientes reales.",
  location: "Chapinero, Bogotá",
  schedule: {
    mode: "always_open",
    timezone: "America/Bogota",
    days: [1, 2, 3, 4, 5, 6, 0],
    openTime: "00:00",
    closeTime: "23:59",
  },
  location_hours: "Chapinero • Abierto 24 horas",
  logo_url: "/demo/logo.svg",
  is_open: true,
  created_at: "2026-01-01T00:00:00.000Z",
};

const DEMO_PRODUCTS: Product[] = [
  {
    id: "demo-1",
    store_id: "demo-store",
    name: "Torta de chocolate",
    description: "Bizcocho húmedo de cacao al 70% con ganache cremoso.",
    price: 12,
    category: "Tortas",
    image_url: "/demo/torta-chocolate.svg",
    is_available: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-2",
    store_id: "demo-store",
    name: "Cheesecake de frutos rojos",
    description: "Base crujiente de galleta con salsa natural de fresas y moras.",
    price: 9.5,
    category: "Postres",
    image_url: "/demo/cheesecake.svg",
    is_available: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-3",
    store_id: "demo-store",
    name: "Caja de 6 alfajores",
    description: "Rellenos de dulce de leche artesanal y coco rallado.",
    price: 8,
    category: "Postres",
    image_url: "/demo/alfajores.svg",
    is_available: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-4",
    store_id: "demo-store",
    name: "Red Velvet porción",
    description: "Suave bizcocho rojo con frosting de queso crema.",
    price: 5.5,
    category: "Tortas",
    image_url: "/demo/red-velvet.svg",
    is_available: false,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-5",
    store_id: "demo-store",
    name: "Cold Brew vainilla",
    description: "Café frío macerado 18 horas con toque de vainilla natural.",
    price: 3.5,
    category: "Bebidas",
    image_url: "/demo/cold-brew.svg",
    is_available: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "demo-6",
    store_id: "demo-store",
    name: "Limonada de hierbabuena",
    description: "Refrescante limonada natural recién exprimida (400 ml).",
    price: 3,
    category: "Bebidas",
    image_url: "/demo/limonada.svg",
    is_available: true,
    created_at: "2026-01-01T00:00:00.000Z",
  },
];

export default function DemoStorePage() {
  return <PublicCatalog store={DEMO_STORE} products={DEMO_PRODUCTS} />;
}
