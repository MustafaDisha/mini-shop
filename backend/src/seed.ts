import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

const categories = [
  { name: "Electronics", slug: "electronics" },
  { name: "Fashion", slug: "fashion" },
  { name: "Home", slug: "home" }
];

const products = [
  ["Bluetooth Headphones", 59.99, "electronics"],
  ["Smart Watch", 129.99, "electronics"],
  ["Wireless Mouse", 24.99, "electronics"],
  ["Denim Jacket", 69.99, "fashion"],
  ["Sneakers", 89.99, "fashion"],
  ["Classic T-Shirt", 19.99, "fashion"],
  ["Coffee Maker", 79.99, "home"],
  ["Table Lamp", 34.99, "home"],
  ["Storage Box", 14.99, "home"],
  ["Wall Clock", 29.99, "home"]
] as const;

async function run() {
  const { data: insertedCategories } = await supabase.from("categories").upsert(categories).select();
  const map = new Map(insertedCategories?.map((c) => [c.slug, c.id]) ?? []);
  const rows = products.map(([name, price, slug]) => ({
    name,
    description: `${name} product description`,
    price,
    image_url: "https://picsum.photos/400/400",
    category_id: map.get(slug),
    is_active: true
  }));
  await supabase.from("products").upsert(rows);
  console.log("Seed complete.");
}

run();
