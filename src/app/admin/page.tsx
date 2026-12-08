import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import type { Product, Store } from "@/types/database";

async function AdminContent() {
  await connection();
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: storeData } = await supabase
    .from("stores")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  const store = (storeData as Store | null) ?? null;

  let products: Product[] = [];
  if (store) {
    const { data: productsData } = await supabase
      .from("products")
      .select("*")
      .eq("store_id", store.id)
      .order("created_at", { ascending: false });

    products = (productsData as Product[] | null) ?? [];
  }

  return (
    <AdminDashboard
      userId={user.id}
      userEmail={user.email ?? ""}
      initialStore={store}
      initialProducts={products}
    />
  );
}

function AdminSkeleton() {
  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-[390px] mx-auto px-4 pt-6 space-y-4">
        <div className="h-16 rounded-[16px] bg-surface border border-outline animate-pulse" />
        <div className="h-24 rounded-[16px] bg-surface border border-outline animate-pulse" />
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <AdminContent />
    </Suspense>
  );
}
