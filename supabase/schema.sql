-- ============================================================================
-- PideYa — Esquema inicial, RLS y Storage (Paso 3)
-- Ejecuta este script completo en el SQL Editor de tu proyecto en Supabase.
-- ============================================================================

-- Extensión para UUIDs
create extension if not exists "pgcrypto";

-- 1. Tabla de Tiendas
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  whatsapp text not null,
  currency text not null default 'USD',
  description text,
  location text,
  schedule jsonb,
  location_hours text,
  logo_url text,
  is_open boolean not null default true,
  created_at timestamptz not null default now(),
  constraint slug_format check (slug ~ '^[a-z0-9-]{3,40}$')
);

-- Una tienda por usuario en el MVP
create unique index if not exists stores_owner_id_unique on public.stores(owner_id);

-- 2. Tabla de Productos
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  description text,
  price numeric(12, 2) not null check (price >= 0),
  category text not null default 'General',
  image_url text,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists products_store_id_idx on public.products(store_id);

-- ============================================================================
-- 3. Row Level Security (RLS)
-- ============================================================================

alter table public.stores enable row level security;
alter table public.products enable row level security;

-- STORES: lectura pública, escritura solo para el dueño
create policy "Tiendas visibles públicamente"
  on public.stores for select
  using (true);

create policy "Dueño crea su tienda"
  on public.stores for insert
  with check (auth.uid() = owner_id);

create policy "Dueño edita su tienda"
  on public.stores for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Dueño elimina su tienda"
  on public.stores for delete
  using (auth.uid() = owner_id);

-- PRODUCTS: lectura pública, escritura solo si la tienda pertenece al usuario
create policy "Productos visibles públicamente"
  on public.products for select
  using (true);

create policy "Dueño crea productos en su tienda"
  on public.products for insert
  with check (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
  );

create policy "Dueño edita productos de su tienda"
  on public.products for update
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
  );

create policy "Dueño elimina productos de su tienda"
  on public.products for delete
  using (
    exists (
      select 1 from public.stores s
      where s.id = store_id and s.owner_id = auth.uid()
    )
  );

-- ============================================================================
-- 4. Storage: Bucket público `store-assets` y políticas por carpeta de usuario
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('store-assets', 'store-assets', true)
on conflict (id) do nothing;

create policy "Lectura pública de store-assets"
  on storage.objects for select
  using (bucket_id = 'store-assets');

create policy "Dueño sube archivos a su carpeta"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'store-assets'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Dueño actualiza archivos de su carpeta"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'store-assets'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'store-assets'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Dueño elimina archivos de su carpeta"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'store-assets'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
