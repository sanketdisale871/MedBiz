import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertOrder } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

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

async function tryFetchCandidates(path: string, data?: any, options?: RequestInit) {
  const candidates: string[] = [];
  
  // 1. dev fallback (useful when frontend dev server and backend on :8080)
  if (!BASE_API) candidates.push(withBase(path, DEV_FALLBACK));
  // 2. explicit VITE_API_URL (if provided)
  if (BASE_API) candidates.push(withBase(path));
  // 3. relative path (same origin)
  candidates.push(path);

  console.debug('[tryFetchCandidates] Trying URLs in order:', candidates);

  let lastErr: any = null;
  for (const c of candidates) {
    try {
      const url = c;
      const requestOptions: RequestInit = {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options?.headers,
        },
      };
      
      // Add body for POST/PUT requests
      if (data && (options?.method === 'POST' || options?.method === 'PUT' || options?.method === 'PATCH')) {
        requestOptions.body = JSON.stringify(data);
      }
      
      console.debug(`[tryFetchCandidates] Trying ${url} with ${options?.method || 'GET'}`);
      const res = await fetch(url, requestOptions);
      if (res.ok) {
        console.debug(`[tryFetchCandidates] Success with ${url}`);
        return await res.json();
      }
      
      // Get detailed error message
      const errorText = await res.text();
      lastErr = new Error(`Request to ${url} failed with status ${res.status}: ${errorText}`);
      console.error(`[tryFetchCandidates] Error details:`, {
        url,
        method: options?.method || 'GET',
        status: res.status,
        statusText: res.statusText,
        errorBody: errorText,
        requestData: data
      });
    } catch (err) {
      lastErr = err;
      console.error(`[tryFetchCandidates] Network error for ${c}:`, err);
    }
  }
  throw lastErr;
}

export function useOrders() {
  return useQuery({
    queryKey: [api.orders.list.path],
    queryFn: async () => {
      return await tryFetchCandidates(api.orders.list.path);
    },
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: [api.orders.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.orders.get.path, { id });
      return await tryFetchCandidates(url);
    },
    enabled: !!id,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  return useMutation({
    mutationFn: async (data: InsertOrder) => {
      // Get user ID from localStorage (same pattern as other hooks)
      const getSessionUserId = () => {
        try {
          const raw = localStorage.getItem('currentUser');
          if (!raw) return undefined;
          const parsed = JSON.parse(raw);
          return parsed?.custId || parsed?.cust_id || parsed?.id || parsed?.customerId || undefined;
        } catch (e) {
          return undefined;
        }
      };

      const userId = getSessionUserId();
      const headers: any = {};
      if (userId) headers['X-User-Id'] = String(userId);

      console.debug('[useCreateOrder] Creating order with data:', data, 'headers:', headers);

      const result = await tryFetchCandidates(api.orders.create.path, data, {
        method: api.orders.create.method,
        headers,
        credentials: "include",
      });
      
      console.debug('[useCreateOrder] Order created successfully:', result);
      return result;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.orders.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.cart.get.path] });
      toast({ title: "Order placed successfully!" });
      setLocation(`/order-confirmation/${data.id}`);
    },
    onError: (error: any) => {
      console.error('[useCreateOrder] Order creation error:', error);
      toast({ 
        variant: "destructive",
        title: "Order failed", 
        description: error?.message || "Could not process your order. Please try again." 
      });
    }
  });
}
