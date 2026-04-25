create table if not exists profiles (
  id uuid primary key,
  name text not null,
  role text not null default 'customer'
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null
);

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  price numeric not null,
  image_url text not null,
  category_id uuid references categories(id),
  is_active boolean not null default true
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  status text not null default 'pending',
  total_amount numeric not null,
  created_at timestamptz not null default now()
);

create table if not exists order_items (
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id),
  quantity integer not null,
  unit_price numeric not null,
  primary key(order_id, product_id)
);
