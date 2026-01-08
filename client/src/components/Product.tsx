import React from "react";
import { ProductCard } from "@/components/ProductCard";

interface ProductProps {
  products?: any[];
  isLoading?: boolean;
  onAddToCart?: (product: any) => void;
  onWishlist?: (product: any) => void;
}

export default function Product({ products, isLoading, onAddToCart, onWishlist }: ProductProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
      {isLoading ? (
        Array(8)
          .fill(0)
          .map((_, i) => (
            <div key={i} className="h-[350px] bg-white rounded-xl border border-border animate-pulse" />
          ))
      ) : (
        products?.map((product: any) => {
          // Normalize product id fields so handlers can reliably read productId
          const rawId = product?.id ?? product?.productId ?? product?.product_id ?? product?.sku ?? product?.sku_id ?? null;
          const numericId = rawId != null && !Number.isNaN(Number(rawId)) ? Number(rawId) : undefined;
          const normalized = { ...product, productId: numericId, product_id: numericId };

          return (
            <ProductCard
              key={normalized.productId ?? product.id ?? Math.random()}
              id={Number(normalized.productId) || Number(product.id) || product.id}
              name={product.name}
              sku={product.sku || product.id}
              price={Number(product.price) || 0}
              imageUrl={product.imageUrl || product.url}
              stock={typeof product.quantity === "number" ? product.quantity : Number(product.stock || product.quantity || 0)}
              onAddToCart={() => onAddToCart && onAddToCart(normalized)}
              onWishlist={() => onWishlist && onWishlist(product)}
            />
          );
        })
      )}
    </div>
  );
}
