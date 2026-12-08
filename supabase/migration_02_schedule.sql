-- Migración: separar ubicación y horario estructurado en stores
alter table public.stores
  add column if not exists location text,
  add column if not exists schedule jsonb;
