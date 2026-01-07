import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertCartItem } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// Use explicit backend base URL so cart requests hit the API server (allow override via VITE_API_URL)
const BASE_API = (import.meta.env?.VITE_API_URL as string) || 'http://localhost:8080';
function withBase(path: string) {
  return `${BASE_API.replace(/\/$/, '')}${path.startsWith('/') ? path : '/' + path}`;
}

export function useCart() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: cartItems, isLoading } = useQuery({
    queryKey: [api.cart.get.path],
    queryFn: async () => {
      const res = await fetch(withBase(api.cart.get.path));
      if (!res.ok) throw new Error("Failed to fetch cart");
      return await res.json();
    },
  });

  const addToCart = useMutation({
    mutationFn: async (item: InsertCartItem) => {
      const res = await fetch(withBase(api.cart.add.path), {
        method: api.cart.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => res.statusText);
        throw new Error(`Failed to add to cart: ${res.status} ${text}`);
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cart.get.path] });
      toast({ title: "Added to cart" });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Add to cart failed", description: err?.message || String(err) });
    }
  });

  const removeFromCart = useMutation({
    mutationFn: async (id: number) => {
      const url = withBase(api.cart.delete.path).replace(":id", String(id));
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove item");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cart.get.path] });
      toast({ title: "Removed from cart" });
    },
    onError: (err: any) => {
      toast({ variant: "destructive", title: "Remove from cart failed", description: err?.message || String(err) });
    }
  });

  return { cartItems, isLoading, addToCart, removeFromCart };
}
