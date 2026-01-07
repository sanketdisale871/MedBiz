import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

// Add a base URL that can be configured via Vite env var VITE_API_URL.
// If not provided, we use relative paths so existing setups keep working.
const BASE_API = (import.meta.env?.VITE_API_URL as string) || '';
const DEV_FALLBACK = 'http://localhost:8080';
function withBase(path: string, base?: string) {
  const b = base ?? BASE_API;
  if (!b) return path;
  // Ensure no duplicate slashes
  return `${b.replace(/\/$/, '')}${path.startsWith('/') ? path : '/' + path}`;
}

async function tryFetchCandidates(path: string, filters?: any) {
  const qs = filters ? `?${new URLSearchParams(filters)}` : '';
  const candidates: string[] = [];
  // 1. explicit VITE_API_URL (if provided)
  if (BASE_API) candidates.push(withBase(path));
  // 2. relative path (same origin)
  candidates.push(`${path}${qs}`);
  // 3. dev fallback (useful when frontend dev server and backend on :8080)
  if (!BASE_API) candidates.push(withBase(path, DEV_FALLBACK));

  let lastErr: any = null;
  for (const c of candidates) {
    try {
      const url = c + (qs && !c.includes("?") ? qs : "");
      const res = await fetch(url);
      if (res.ok) return await res.json();
      lastErr = new Error(`Request to ${url} failed with status ${res.status}`);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

export function useProducts(filters?: any) {
  return useQuery({
    queryKey: [api.products.list.path, filters],
    queryFn: async () => {
      return await tryFetchCandidates(api.products.list.path, filters);
    },
  });
}

export function useProduct(id: number) {
  return useQuery({
    queryKey: [api.products.get.path, id],
    queryFn: async () => {
      if (!id) throw new Error("Invalid id");
      // Try the same candidate order for single product
      const path = buildUrl(api.products.get.path, { id });
      return await tryFetchCandidates(path);
    },
    enabled: !!id,
  });
}
