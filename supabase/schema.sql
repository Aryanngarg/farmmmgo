-- FarmGo Database Schema with Crop Images, Quality Tiers, Stock & Bargains

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  role text check (role in ('farmer','vendor')),
  village text,
  phone text default '+91 98765 43210',
  whatsapp text default '+91 98765 43210',
  lat double precision,
  lng double precision,
  lang text default 'en',
  rating_avg numeric default 0,
  rating_count int default 0,
  created_at timestamptz default now()
);

create table listings (
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid references profiles(id) on delete cascade,
  crop text not null,
  qty_kg numeric not null,
  stock_kg numeric not null default 100,
  ask_price numeric not null,
  village text,
  farmer_phone text,
  quality text default 'Grade A' check (quality in ('Grade A', 'Grade B', 'Grade C')),
  quality_notes text,
  is_organic boolean default false,
  image_url text,
  lat double precision,
  lng double precision,
  pickup_date date,
  mandi_price numeric,
  mandi_source text,
  mandi_date text,
  status text default 'open' check (status in ('open','sold')),
  created_at timestamptz default now()
);

create table bargains (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id) on delete cascade,
  farmer_id uuid references profiles(id),
  vendor_id uuid references profiles(id),
  vendor_name text,
  vendor_phone text,
  crop text not null,
  quality text default 'Grade A',
  requested_qty_kg numeric not null,
  ask_price numeric not null,
  offer_price numeric not null,
  counter_price numeric,
  total_offer numeric not null,
  note text,
  status text default 'pending' check (status in ('pending','accepted','countered','declined')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings(id) on delete cascade,
  bargain_id uuid references bargains(id) on delete set null,
  farmer_id uuid references profiles(id),
  vendor_id uuid references profiles(id),
  qty_kg numeric,
  offer_price numeric,
  quality text,
  crop_image text,
  farmer_phone text,
  transport_est numeric,
  transport_share numeric,
  status text default 'accepted' check (status in ('accepted','picked_up','delivered','paid')),
  farmer_rated boolean default false,
  vendor_rated boolean default false,
  created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table listings enable row level security;
alter table bargains enable row level security;
alter table orders enable row level security;

create policy p_read on profiles for select to authenticated using (true);
create policy p_ins on profiles for insert to authenticated with check (id = auth.uid());
create policy p_upd on profiles for update to authenticated using (id = auth.uid());

create policy l_read on listings for select to authenticated using (true);
create policy l_ins on listings for insert to authenticated with check (farmer_id = auth.uid());
create policy l_upd on listings for update to authenticated using (true);

create policy b_read on bargains for select to authenticated using (farmer_id = auth.uid() or vendor_id = auth.uid());
create policy b_ins on bargains for insert to authenticated with check (vendor_id = auth.uid());
create policy b_upd on bargains for update to authenticated using (farmer_id = auth.uid() or vendor_id = auth.uid());

create policy o_read on orders for select to authenticated using (farmer_id = auth.uid() or vendor_id = auth.uid());
create policy o_ins on orders for insert to authenticated with check (vendor_id = auth.uid());
create policy o_upd on orders for update to authenticated using (farmer_id = auth.uid() or vendor_id = auth.uid());

create or replace function rate_order(p_order uuid, p_stars int) returns void
language plpgsql security definer as $$
declare o orders; target uuid;
begin
  select * into o from orders where id = p_order;
  if o.status <> 'paid' then raise exception 'not paid'; end if;
  if auth.uid() = o.farmer_id and not o.farmer_rated then
    target := o.vendor_id; update orders set farmer_rated = true where id = p_order;
  elsif auth.uid() = o.vendor_id and not o.vendor_rated then
    target := o.farmer_id; update orders set vendor_rated = true where id = p_order;
  else raise exception 'not allowed'; end if;
  update profiles set rating_avg = (rating_avg*rating_count + p_stars)/(rating_count+1),
    rating_count = rating_count + 1 where id = target;
end $$;
