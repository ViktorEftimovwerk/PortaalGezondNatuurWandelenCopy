import { createClient } from "@supabase/supabase-js";

const PROJECT_ID = "cyeryehxujekrymibybx";
const ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN5ZXJ5ZWh4dWpla3J5bWlieWJ4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQwMTg5NjUsImV4cCI6MjA5OTU5NDk2NX0._lnqilok_Unr9aUBDrfboYPMNN131-dYiM4_-Iwd7CM";

export const supabase = createClient(`https://${PROJECT_ID}.supabase.co`, ANON_KEY);

export const API_BASE = `https://${PROJECT_ID}.supabase.co/functions/v1/make-server-841d36b4`;

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
}

export async function apiGet(path: string) {
  const headers = await authHeaders();
  const res = await fetch(`${API_BASE}${path}`, { headers });
  return res.json();
}

export async function apiPost(path: string, body: unknown) {
  const headers = await authHeaders();
  const res = await fetch(`${API_BASE}${path}`, { method: "POST", headers, body: JSON.stringify(body) });
  return res.json();
}

export async function apiDelete(path: string) {
  const headers = await authHeaders();
  const res = await fetch(`${API_BASE}${path}`, { method: "DELETE", headers });
  return res.json();
}

export async function apiUpload(path: string, formData: FormData) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(`${API_BASE}${path}`, { method: "POST", headers, body: formData });
  return res.json();
}
