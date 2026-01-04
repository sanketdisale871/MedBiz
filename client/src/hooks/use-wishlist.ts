import { useQuery, useMutation } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { queryClient } from "../lib/queryClient";

export function useWishlist() {
  const queryKey = [api.wishlist.get.path];

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const res = await fetch(api.wishlist.get.path);
      if (!res.ok) throw new Error("Failed to fetch wishlist");
      return await res.json();
    }
  });

  const addMutation = useMutation({
    mutationFn: async (productId: number) => {
      const res = await fetch(api.wishlist.add.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId })
      });
      if (!res.ok) throw new Error("Failed to add to wishlist");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    }
  });

  const removeMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(buildUrl(api.wishlist.delete.path, { id }), {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Failed to remove from wishlist");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
    }
  });

  return {
    wishlistItems: query.data,
    isLoading: query.isLoading,
    addToWishlist: addMutation,
    removeFromWishlist: removeMutation
  };
}
