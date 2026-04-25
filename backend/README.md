# Backend API

## Setup

1. `cp envExample.txt .env`
2. Fill Supabase keys in `.env`
3. `npm install`
4. `npm run dev`

## Required Tables

- `profiles` (id uuid, name text, role text)
- `categories` (id uuid, name text, slug text)
- `products` (id uuid, name, description, price, image_url, category_id, is_active)
- `orders` (id uuid, user_id, status, total_amount, created_at)
- `order_items` (order_id, product_id, quantity, unit_price)

## Seed

Run `npm run seed` to create 3 categories and 10 products.

## Test Credentials

- Admin: add manually in Supabase Auth and set `profiles.role = 'admin'`
- Customer: register from mobile app

## Environment Setup

1. Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```
