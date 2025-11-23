import { ItemsQuery, ItemsResponse, Item } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

function buildUrl(path: string, params?: Record<string, unknown>): string {
  const url = new URL(path, API_URL);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

async function fetchJson<T>(path: string, params?: Record<string, unknown>): Promise<T> {
  const url = buildUrl(path, params);
  const res = await fetch(url, { headers: { Accept: "application/json" }, cache: "no-store" });
  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || res.statusText);
  }
  return (await res.json()) as T;
}

export async function fetchItems(params: ItemsQuery): Promise<ItemsResponse> {
  return fetchJson<ItemsResponse>("/items", params);
}

export async function fetchItem(id: number): Promise<Item> {
  return fetchJson<Item>(`/items/${id}`);
}
