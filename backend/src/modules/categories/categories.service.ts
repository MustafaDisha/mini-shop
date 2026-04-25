import { admin } from "../../config/supabase.js";
import { httpError } from "../../utils/errors.js";

export async function getCategories() {
  const { data, error } = await admin
    .from("categories")
    .select("*")
    .order("name");
  if (error) throw httpError(400, error.message, "BadRequest");
  return data;
}

export async function createCategory(body: { name: string; slug: string }) {
  const { data, error } = await admin
    .from("categories")
    .insert(body)
    .select()
    .single();
  if (error) throw httpError(400, error.message, "BadRequest");
  return data;
}

export async function updateCategory(
  id: string,
  updates: { name?: string; slug?: string },
) {
  const { data, error } = await admin
    .from("categories")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw httpError(400, error.message, "BadRequest");
  return data;
}

export async function deleteCategory(id: string) {
  const { error } = await admin.from("categories").delete().eq("id", id);
  if (error) throw httpError(400, error.message, "BadRequest");
  return { message: "Category deleted" };
}
