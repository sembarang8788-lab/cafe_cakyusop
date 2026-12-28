-- Skema database final Cafe Cak Yusop (Supabase PostgreSQL)
-- Tabel utama yang dipakai aplikasi dan server Peran B.

create table if not exists public.users (
  id bigint generated always as identity primary key,
  username text not null,
  email text,
  password_hash text,
  role text not null default 'kasir' check (role in ('owner','admin','kasir')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id bigint generated always as identity primary key,
  name varchar(120) not null,
  description text not null default '',
  category varchar(30) not null check (category in ('makanan','minuman','snack','paket')),
  price integer not null check (price >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Tabel operasional aplikasi (dibaca tampilan React dari Supabase):
-- products (menu & stok), orders (transaksi), order_items (rincian transaksi),
-- expenses (pengeluaran). Bucket storage: menu-images (gambar menu).
-- RLS aktif; akses langsung anon/authenticated ke users dan menu_items dicabut,
-- server mengaksesnya memakai service-role key dari sisi backend saja.
