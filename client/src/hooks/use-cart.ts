import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// Use explicit backend base URL so cart requests hit the API server (allow override via VITE_API_URL)
const BASE_API = (import.meta.env?.VITE_API_URL as string) || 'http://localhost:8080';
function withBase(path: string) {
  return `${BASE_API.replace(/\/$/, '')}${path.startsWith('/') ? path : '/' + path}`;
}

// Local fallback cart storage key
const LOCAL_CART_KEY = 'local_cart_v1';

function readLocalCart(): any[] {
  try {
    const raw = localStorage.getItem(LOCAL_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function writeLocalCart(items: any[]) {
  try {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
  } catch (e) {
    // ignore
  }
}

function getSessionUserId(): number | undefined {
  try {
    const raw = localStorage.getItem('currentUser');
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    return parsed?.custId || parsed?.cust_id || parsed?.id || parsed?.customerId || undefined;
  } catch (e) {
    return undefined;
  }
}

// Minimal InsertCartItem shape used by mutation (kept local to avoid relying on generated types)
export interface InsertCartItem {
  userId?: number;
  productId: number;
  quantity: number;
}

export function useCart() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: cartItems, isLoading } = useQuery({
    queryKey: [api.cart.get.path],
    queryFn: async () => {
      const headers: any = { "Content-Type": "application/json" };
      const sessionId = getSessionUserId();
      if (sessionId) headers['X-User-Id'] = String(sessionId);
      const url = withBase(api.cart.get.path);
      console.debug('[useCart] fetching cart from', url, 'headers:', headers);
      try {
        const res = await fetch(url, { headers });
        if (!res.ok) throw new Error("Failed to fetch cart");
        const json = await res.json();
        // hydrate local fallback as well
        writeLocalCart(json || []);
        return json;
      } catch (e) {
        console.warn('[useCart] fetch cart failed, using local fallback', e);
        // user-facing notification so they know backend isn't reachable
        try {
          toast({ variant: 'destructive', title: 'Could not load cart', description: 'Backend unavailable — showing local cart.' });
        } catch (err) {
          // swallow if toast not available for some reason
          console.debug('[useCart] toast failed', err);
        }
        // network failed or CORS, return local fallback
        const local = readLocalCart();
        return local;
      }
    },
  });

  const addToCart = useMutation({
    mutationFn: async (item: InsertCartItem) => {
      console.debug('[useCart] addToCart.mutationFn called', item);

      // Validate input early to avoid sending a broken request to backend
      if (!item || !(item.productId || item.product_id)) {
        throw new Error("Missing productId in addToCart payload");
      }

      // try to POST to backend; if network/CORS fails, fallback to localStorage
      try {
        const headers: any = { "Content-Type": "application/json" };
        const sessionId = getSessionUserId();
        const userIdFromItem = item?.userId;
        const useId = sessionId ?? userIdFromItem;
        if (useId) headers['X-User-Id'] = String(useId);
        console.debug('[useCart] sending to server', withBase(api.cart.add.path), { headers, body: item });

        const res = await fetch(withBase(api.cart.add.path), {
          method: api.cart.add.method,
          headers,
          body: JSON.stringify(item),
        });
        if (!res.ok) {
          const text = await res.text().catch(() => res.statusText);
          throw new Error(`Failed to add to cart: ${res.status} ${text}`);
        }
        const json = await res.json();
        console.debug('[useCart] server returned', json);
        return json;
      } catch (err) {
        console.warn('[useCart] network/backend error, falling back to local cart', err);
        // Network/CORS or other failure. Use local fallback and return optimistic item
        const local = readLocalCart();
        // If an item for same productId & userId exists locally, increment quantity instead of pushing duplicate
        const userKey = (item?.userId ?? getSessionUserId() ?? 0);
        const existingIndex = local.findIndex((it: any) => (it.productId || it.product?.id || it.product_id) === item.productId && ((it.userId || it.user_id || 0) === userKey));
        if (existingIndex >= 0) {
          local[existingIndex].quantity = (Number(local[existingIndex].quantity || 0) + Number(item.quantity || 1));
          writeLocalCart(local);
          // Update cache
          queryClient.setQueryData([api.cart.get.path], local);
          return local[existingIndex];
        }

        const optimistic = { id: Date.now(), ...item };
        local.push(optimistic);
        writeLocalCart(local);
        // also update the react-query cache so UI reflects change
        queryClient.setQueryData([api.cart.get.path], (old: any) => {
          const arr = Array.isArray(old) ? [...old] : [];
          arr.push(optimistic);
          return arr;
        });
        return optimistic;
      }
    },
    onMutate: async (item: InsertCartItem) => {
      console.debug('[useCart] onMutate', item);
      // optimistic update: merge with existing item when product already in cart
      await queryClient.cancelQueries({ queryKey: [api.cart.get.path] });
      const previous = queryClient.getQueryData([api.cart.get.path]);

      const current = Array.isArray(previous) ? [...previous] : [];
      const sessionId = getSessionUserId();
      const userKey = item?.userId ?? sessionId ?? 0;

      // If we have a logged-in session, don't perform optimistic quantity increments to avoid double-counting.
      if (sessionId) {
        // Let the server handle the authoritative update; still return previous for rollback.
        return { previous };
      }

      const matchIndex = current.findIndex((it: any) => (it.productId || it.product?.id || it.product_id) === item.productId && ((it.userId || it.user_id || 0) === userKey));

      if (matchIndex >= 0) {
        // increment existing (anonymous/local fallback path)
        const updated = { ...current[matchIndex] };
        updated.quantity = (Number(updated.quantity || 0) + Number(item.quantity || 1));
        current[matchIndex] = updated;
        // update local storage
        const local = readLocalCart();
        const li = local.findIndex((it: any) => (it.productId || it.product?.id || it.product_id) === item.productId && ((it.userId || it.user_id || 0) === userKey));
        if (li >= 0) {
          local[li].quantity = updated.quantity;
        } else {
          local.push(updated);
        }
        writeLocalCart(local);
        queryClient.setQueryData([api.cart.get.path], current);
        return { previous, optimistic: updated };
      } else {
        const optimistic = { id: Date.now(), ...item };
        current.push(optimistic);
        // update local storage
        const local = readLocalCart();
        local.push(optimistic);
        writeLocalCart(local);
        queryClient.setQueryData([api.cart.get.path], current);
        return { previous, optimistic };
      }
    },
    onSuccess: (data: any, variables: any, context: any) => {
      console.debug('[useCart] onSuccess', data);
      try {
        // Merge server response into cache to avoid double increments from optimistic updates.
        // data is expected to be the saved CartItem returned by the server.
        const serverItem = data;
        const current = queryClient.getQueryData([api.cart.get.path]) || [];
        const sessionId = getSessionUserId();
        const userKey = (serverItem?.userId ?? serverItem?.user_id ?? sessionId ?? 0);

        // Build updated array by replacing any matching productId+userId with serverItem
        const updated = Array.isArray(current) ? current.map((it: any) => {
          const itProductId = (it.productId || it.product?.id || it.product_id);
          const itUserId = (it.userId || it.user_id || 0);
          if (itProductId === (serverItem.productId || serverItem.product_id || serverItem.product?.id) && itUserId === userKey) {
            return serverItem;
          }
          return it;
        }) : [serverItem];

        // If serverItem wasn't present, append it
        const found = updated.find((it: any) => (it.id === serverItem.id) || ((it.productId || it.product?.id || it.product_id) === (serverItem.productId || serverItem.product_id || serverItem.product?.id) && (it.userId || it.user_id || 0) === userKey));
        if (!found) updated.push(serverItem);

        // persist to local storage and update cache
        writeLocalCart(updated);
        queryClient.setQueryData([api.cart.get.path], updated);
      } catch (e) {
        // fallback: invalidate so we fetch server state
        queryClient.invalidateQueries({ queryKey: [api.cart.get.path] });
      }

      toast({ title: "Added to cart" });
    },
    onError: (err: any, variables: any, context: any) => {
      // If we had a previous snapshot, restore it
      if (context?.previous) {
        queryClient.setQueryData([api.cart.get.path], context.previous);
        writeLocalCart(context.previous || []);
      }
      const msg = err?.message || String(err);
      console.error('[useCart] addToCart.onError', err);

      // Tailored messages for common failure modes
      if (msg.includes('Missing productId')) {
        toast({ variant: 'destructive', title: 'Add failed: missing product id', description: 'This product does not have a valid identifier.' });
        return;
      }
      if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('ECONNREFUSED')) {
        // Network/backend unreachable — inform and indicate local fallback
        toast({ variant: 'destructive', title: 'Backend unreachable', description: 'Could not reach backend. Your item was saved locally.' });
        return;
      }

      // Generic fallback
      toast({ variant: "destructive", title: "Add to cart failed", description: msg });
    }
  });

  const removeFromCart = useMutation({
    mutationFn: async (id: number) => {
      try {
        const url = withBase(api.cart.delete.path).replace(":id", String(id));
        const res = await fetch(url, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to remove item");
        return true;
      } catch (e) {
        // fallback to local removal
        const local = readLocalCart().filter((it: any) => it.id !== id);
        writeLocalCart(local);
        queryClient.setQueryData([api.cart.get.path], local);
        return true;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cart.get.path] });
      toast({ title: "Removed from cart" });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Remove from cart failed", description: err?.message || String(err) });
    }
  });

  const updateQuantity = useMutation({
    mutationFn: async ({ itemId, quantity }: { itemId: number; quantity: number }) => {
      const url = withBase(api.cart.update.path).replace(":id", String(itemId));
      try {
        const res = await fetch(url, {
          method: api.cart.update.method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quantity }),
        });
        if (!res.ok) {
          const text = await res.text().catch(() => res.statusText);
          throw new Error(`Failed to update quantity: ${res.status} ${text}`);
        }
        const json = await res.json();
        // Update cache: replace the cart item with returned data
        const current = queryClient.getQueryData([api.cart.get.path]) || [];
        const updated = Array.isArray(current) ? current.map((it: any) => (it.id === json.id ? json : it)) : [json];
        writeLocalCart(updated);
        queryClient.setQueryData([api.cart.get.path], updated);
        return json;
      } catch (e) {
        // fallback to local update
        const local = readLocalCart().map((it: any) => it.id === itemId ? { ...it, quantity } : it);
        writeLocalCart(local);
        queryClient.setQueryData([api.cart.get.path], local);
        throw e;
      }
    },
    onSuccess: () => {
      toast({ title: "Quantity updated" });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Update failed", description: err?.message || String(err) });
    }
  });

  return { cartItems, isLoading, addToCart, removeFromCart, updateQuantity };
}
