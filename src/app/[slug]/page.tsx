import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PublicCatalog } from "@/components/catalog/PublicCatalog";
import type { Product, Store } from "@/types/database";

interface StorePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: StorePageProps): Promise<Metadata> {
  await connection();
  const { slug } = await params;
  const supabase = await createClient();

  const { data: store } = await supabase
    .from("stores")
    .select("name, description, logo_url")
    .eq("slug", slug)
    .maybeSingle();

  if (!store) {
    return { title: "Tienda no encontrada — PideYa" };
  }

  const title = `${store.name} — PideYa`;
  const description =
    store.description ?? `Haz tu pedido directo por WhatsApp en ${store.name}.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: store.logo_url
        ? [{ url: store.logo_url, alt: store.name }]
        : [],
    },
  };
}

async function StoreContent({ params }: StorePageProps) {
  await connection();
  const { slug } = await params;
  const supabase = await createClient();

  const { data: storeData } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!storeData) {
    notFound();
  }

  const store = storeData as Store;

  const { data: productsData } = await supabase
    .from("products")
    .select("*")
    .eq("store_id", store.id)
    .order("created_at", { ascending: true });

  const products = (productsData as Product[] | null) ?? [];

  return <PublicCatalog store={store} products={products} />;
}

function StoreSkeleton() {
  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-[390px] mx-auto px-4 pt-6 space-y-4">
        <div className="h-24 rounded-[16px] bg-surface border border-outline animate-pulse" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-52 rounded-[16px] bg-surface border border-outline animate-pulse" />
          <div className="h-52 rounded-[16px] bg-surface border border-outline animate-pulse" />
        </div>
      </div>
    </main>
  );
}

export default function StorePage({ params }: StorePageProps) {
  return (
    <Suspense fallback={<StoreSkeleton />}>
      <StoreContent params={params} />
    </Suspense>
  );
}
