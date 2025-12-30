import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertCartItem } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useCart() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: cartItems, isLoading } = useQuery({
    queryKey: [api.cart.get.path],
    queryFn: async () => {
      const res = await fetch(api.cart.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch cart");
      return await res.json();
    },
  });

  const addToCart = useMutation({
    mutationFn: async (item: InsertCartItem) => {
      const res = await fetch(api.cart.add.path, {
        method: api.cart.add.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to add to cart");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cart.get.path] });
      toast({ title: "Added to cart" });
    },
  });

  const removeFromCart = useMutation({
    mutationFn: async (id: number) => {
      const url = api.cart.delete.path.replace(":id", String(id));
      const res = await fetch(url, { 
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to remove item");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.cart.get.path] });
      toast({ title: "Removed from cart" });
    },
  });

  return { cartItems, isLoading, addToCart, removeFromCart };
}
