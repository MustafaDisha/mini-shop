import { admin } from "../../config/supabase.js";
import { httpError } from "../../utils/errors.js";
import type { Product, ProductQuery } from "./products.types.js";

export async function getProducts(query: ProductQuery): Promise<Product[]> {
  let q = admin
    .from("products")
    .select(
      "id,name,description,price,image_url,is_active,category_id,categories(name,slug)",
    )
    .eq("is_active", true);
  if (query.search) q = q.ilike("name", `%${query.search}%`);
  if (query.category) q = q.eq("category_id", query.category);
  const { data, error } = await q.order("name");
  if (error) throw httpError(400, error.message, "BadRequest");
  return data || [];
}

export async function getProductById(id: string): Promise<Product> {
  const { data, error } = await admin
    .from("products")
    .select("*")
    .eq("id", id)
    .single();
  if (error) throw httpError(404, "Product not found", "NotFound");
  return data;
}

export async function createProduct(body: {
  name: string;
  description: string;
  price: number;
  image_url: string;
  category_id: string;
}) {
  const { data, error } = await admin
    .from("products")
    .insert({ ...body, is_active: true })
    .select()
    .single();
  if (error) throw httpError(400, error.message, "BadRequest");
  return data;
}

export async function updateProduct(
  id: string,
  updates: Partial<{
    name: string;
    description: string;
    price: number;
    image_url: string;
    category_id: string;
    is_active: boolean;
  }>,
) {
  const { data, error } = await admin
    .from("products")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw httpError(400, error.message, "BadRequest");
  return data;
}

export async function softDeleteProduct(id: string) {
  const { error } = await admin
    .from("products")
    .update({ is_active: false })
    .eq("id", id);
  if (error) throw httpError(400, error.message, "BadRequest");
  return { message: "Product soft-deleted" };
}

export async function getActiveProductsCount(): Promise<{ count: number }> {
  const { count, error } = await admin
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true);

  if (error) throw httpError(400, error.message, "BadRequest");
  return { count: count || 0 };
}
