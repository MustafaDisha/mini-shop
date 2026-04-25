import { api, getAuthHeader } from "./api";

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category_id: string;
  is_active: boolean;
};

export async function getProducts(params?: { search?: string; categoryId?: string }) {
  const headers = getAuthHeader();
  const response = await api.get("/products", {
    headers,
    params: { search: params?.search, category: params?.categoryId }
  });
  return (response.data ?? []) as Product[];
}

export async function updateProduct(id: string, updates: Partial<Product>) {
  const headers = getAuthHeader();
  const response = await api.patch(`/products/${id}`, updates, { headers });
  return response.data as Product;
}

export async function createProduct(payload: Omit<Product, "id" | "is_active">) {
  const headers = getAuthHeader();
  const response = await api.post("/products", payload, { headers });
  return response.data as Product;
}

export async function softDeleteProduct(id: string) {
  const headers = getAuthHeader();
  await api.delete(`/products/${id}`, { headers });
}
