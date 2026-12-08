# 02 — Arquitectura y Base de Datos (Next.js + Supabase)

---

## 1. Arquitectura General

- **Framework:** Next.js (App Router) con TypeScript.
- **Renderizado:**
  - `/[slug]`: Server Component para cargar tienda y productos públicos desde Supabase (SEO + carga inicial rápida), hidratando el carrito interactivo en el cliente (`localStorage` por `slug`).
  - `/admin`: Ruta protegida; verifica sesión con Supabase Auth (`@supabase/ssr`).
- **Imágenes:** Compresión en el navegador antes de subir al bucket público `store-assets` en Supabase Storage (límite recomendado: máx. ~500 KB por imagen tras compresión).

---

## 2. Reglas de Negocio Clave (MVP)

### Slugs Reservados
Para evitar conflictos con las rutas de la aplicación, el campo `stores.slug` debe validar formato `^[a-z0-9-]+$` (3 a 40 caracteres) y **bloquear** al menos:
`admin`, `login`, `register`, `signup`, `demo`, `api`, `auth`, `dashboard`, `settings`, `pricing`, `about`, `terms`, `privacy`.

### Formato de Moneda
Cada tienda guarda su código de moneda (`COP`, `MXN`, `USD`, `EUR`, etc.) para formatear precios de forma consistente con `Intl.NumberFormat` (sin decimales obligatorios en monedas como `COP`, con 2 decimales en `USD`/`MXN`/`EUR`).

### Generación del Enlace de WhatsApp
Al confirmar en el drawer de checkout:
1. Limpiar `store.whatsapp` dejando solo dígitos (con código de país, ej. `573001234567`).
2. Construir el texto estructurado del pedido (tienda, cliente, tipo de entrega, dirección si aplica, lista de ítems con cantidad y subtotal, notas y total).
3. Abrir `https://wa.me/${digits}?text=${encodeURIComponent(message)}`.

---

## 3. Esquema SQL Inicial (Supabase / PostgreSQL)

```sql
-- Extensión para UUIDs
create extension if not exists "pgcrypto";

-- 1. Tabla de Tiendas
create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  whatsapp text not null,
  currency text not null default 'USD',
  description text,
  location_hours text,
  logo_url text,
  is_open boolean not null default true,
  created_at timestamptz not null default now(),
  constraint slug_format check (slug ~ '^[a-z0-9-]{3,40}$')
);

-- Una tienda por usuario en el MVP (opcional, simplifica /admin)
create unique index stores_owner_id_unique on public.stores(owner_id);

-- 2. Tabla de Productos
create table public.products (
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

create index products_store_id_idx on public.products(store_id);
```

---

## 4. Seguridad: Row Level Security (RLS)

```sql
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
```

---

## 5. Storage (Supabase)

- **Bucket:** `store-assets` (público para lectura de imágenes en el catálogo).
- **Estructura de rutas:** `{user_id}/logo.{ext}` y `{user_id}/products/{product_id}.{ext}`.
- **Política:** Lectura pública (`SELECT`); subida, actualización y borrado restringidos a usuarios autenticados dentro de su propia carpeta `auth.uid()::text = (storage.foldername(name))[1]`.
