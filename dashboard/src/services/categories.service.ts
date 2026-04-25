import { api, getAuthHeader } from "./api";

export type Category = {
  id: string;
  name: string;
  slug: string;
};

export async function getCategories() {
  const headers = getAuthHeader();
  const response = await api.get("/categories", { headers });
  return (response.data ?? []) as Category[];
}

export async function createCategory(payload: Pick<Category, "name" | "slug">) {
  const headers = getAuthHeader();
  const response = await api.post("/categories", payload, { headers });
  return response.data as Category;
}

export async function updateCategory(id: string, payload: Partial<Pick<Category, "name" | "slug">>) {
  const headers = getAuthHeader();
  const response = await api.patch(`/categories/${id}`, payload, { headers });
  return response.data as Category;
}

export async function deleteCategory(id: string) {
  const headers = getAuthHeader();
  await api.delete(`/categories/${id}`, { headers });
}
