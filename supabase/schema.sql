create extension if not exists "pgcrypto";

create type public.user_role as enum ('admin', 'karyawan');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null,
  email text not null unique,
  role public.user_role not null default 'karyawan',
  aktif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.produk (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  sku text unique,
  kategori text,
  harga numeric(14, 2) not null check (harga >= 0),
  stok integer not null default 0 check (stok >= 0),
  aktif boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.penjualan (
  id uuid primary key default gen_random_uuid(),
  nomor_invoice text not null unique,
  karyawan_id uuid not null references public.profiles(id),
  total numeric(14, 2) not null check (total >= 0),
  catatan text,
  created_at timestamptz not null default now()
);

create table public.detail_penjualan (
  id uuid primary key default gen_random_uuid(),
  penjualan_id uuid not null references public.penjualan(id) on delete cascade,
  produk_id uuid not null references public.produk(id),
  qty integer not null check (qty > 0),
  harga numeric(14, 2) not null check (harga >= 0),
  subtotal numeric(14, 2) not null check (subtotal >= 0),
  created_at timestamptz not null default now()
);

create index idx_produk_aktif on public.produk(aktif);
create index idx_penjualan_karyawan on public.penjualan(karyawan_id);
create index idx_detail_penjualan_id on public.detail_penjualan(penjualan_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger set_produk_updated_at
before update on public.produk
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nama, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nama', split_part(new.email, '@', 1)),
    new.email,
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'karyawan')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.produk enable row level security;
alter table public.penjualan enable row level security;
alter table public.detail_penjualan enable row level security;

create or replace function public.current_user_role()
returns public.user_role
language sql
security definer
stable
as $$
  select role from public.profiles where id = auth.uid() and aktif = true;
$$;

create policy "profiles_select_own_or_admin"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.current_user_role() = 'admin');

create policy "profiles_admin_update"
on public.profiles for update
to authenticated
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

create policy "profiles_admin_insert"
on public.profiles for insert
to authenticated
with check (public.current_user_role() = 'admin');

create policy "produk_select_authenticated"
on public.produk for select
to authenticated
using (public.current_user_role() in ('admin', 'karyawan'));

create policy "produk_admin_insert"
on public.produk for insert
to authenticated
with check (public.current_user_role() = 'admin');

create policy "produk_admin_update"
on public.produk for update
to authenticated
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');

create policy "produk_admin_delete"
on public.produk for delete
to authenticated
using (public.current_user_role() = 'admin');

create policy "penjualan_select_admin_or_own"
on public.penjualan for select
to authenticated
using (public.current_user_role() = 'admin' or karyawan_id = auth.uid());

create policy "penjualan_karyawan_insert"
on public.penjualan for insert
to authenticated
with check (public.current_user_role() = 'karyawan' and karyawan_id = auth.uid());

create policy "detail_select_admin_or_owner"
on public.detail_penjualan for select
to authenticated
using (
  public.current_user_role() = 'admin'
  or exists (
    select 1
    from public.penjualan
    where penjualan.id = detail_penjualan.penjualan_id
      and penjualan.karyawan_id = auth.uid()
  )
);

create policy "detail_karyawan_insert"
on public.detail_penjualan for insert
to authenticated
with check (
  public.current_user_role() = 'karyawan'
  and exists (
    select 1
    from public.penjualan
    where penjualan.id = detail_penjualan.penjualan_id
      and penjualan.karyawan_id = auth.uid()
  )
);

create or replace function public.create_penjualan(
  p_nomor_invoice text,
  p_catatan text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_penjualan_id uuid;
  v_total numeric(14, 2) := 0;
  v_item jsonb;
  v_produk public.produk%rowtype;
  v_qty integer;
begin
  if public.current_user_role() <> 'karyawan' then
    raise exception 'Hanya karyawan aktif yang dapat membuat transaksi.';
  end if;

  if jsonb_array_length(p_items) = 0 then
    raise exception 'Transaksi harus memiliki minimal satu item.';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'qty')::integer;

    select *
    into v_produk
    from public.produk
    where id = (v_item->>'produk_id')::uuid
      and aktif = true
    for update;

    if not found then
      raise exception 'Produk tidak ditemukan atau tidak aktif.';
    end if;

    if v_qty <= 0 then
      raise exception 'Jumlah produk harus lebih dari 0.';
    end if;

    if v_produk.stok < v_qty then
      raise exception 'Stok % tidak mencukupi.', v_produk.nama;
    end if;

    v_total := v_total + (v_produk.harga * v_qty);
  end loop;

  insert into public.penjualan (nomor_invoice, karyawan_id, total, catatan)
  values (p_nomor_invoice, auth.uid(), v_total, p_catatan)
  returning id into v_penjualan_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'qty')::integer;

    select *
    into v_produk
    from public.produk
    where id = (v_item->>'produk_id')::uuid
    for update;

    insert into public.detail_penjualan (penjualan_id, produk_id, qty, harga, subtotal)
    values (v_penjualan_id, v_produk.id, v_qty, v_produk.harga, v_produk.harga * v_qty);

    update public.produk
    set stok = stok - v_qty
    where id = v_produk.id;
  end loop;

  return v_penjualan_id;
end;
$$;

insert into public.produk (nama, sku, kategori, harga, stok, aktif)
values
  ('Kopi Arabika 250g', 'KOP-ARB-250', 'Minuman', 65000, 25, true),
  ('Teh Melati Premium', 'TEH-MLT-100', 'Minuman', 28000, 40, true),
  ('Gula Aren Cair', 'GLA-ARN-500', 'Bahan', 42000, 18, true)
on conflict (sku) do nothing;
