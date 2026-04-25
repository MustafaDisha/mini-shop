import axios from "axios";
import { supabase } from "./supabase";

const TOKEN_KEY = "ok_admin_token";
const API_URL = import.meta.env.VITE_API_URL as string;

export const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function setAccessToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export async function clearAccessToken() {
  await supabase.auth.signOut();
  localStorage.removeItem(TOKEN_KEY);
}

export function hasAccessToken() {
  return Boolean(localStorage.getItem(TOKEN_KEY));
}

export function getAuthHeader() {
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}
