import { api, getAuthHeader } from "./api";

export type Category = {
  id: string;
  name: string;
  slug: string;
};

export async function getCategories() {
  const headers = await getAuthHeader();
  const response = await api.get("/categories", { headers });
  return (response.data ?? []) as Category[];
}
