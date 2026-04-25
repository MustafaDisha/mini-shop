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
  const headers = await getAuthHeader();
  const response = await api.get("/products", {
    headers,
    params: { search: params?.search, category: params?.categoryId }
  });
  return (response.data ?? []) as Product[];
}
