import { api, getAuthHeader } from "./api";

export type Profile = {
  id: string;
  name: string;
  role: "admin" | "customer";
};

export async function getMyProfile() {
  const headers = getAuthHeader();
  const response = await api.get("/profiles/me", { headers });
  return response.data as Profile;
}

export async function updateMyProfile(payload: { name: string }) {
  const headers = getAuthHeader();
  const response = await api.patch("/profiles/me", payload, { headers });
  return response.data as Profile;
}

export async function getAllProfiles() {
  const headers = getAuthHeader();
  const response = await api.get("/profiles", { headers });
  return (response.data ?? []) as Profile[];
}
