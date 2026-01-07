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
        products?.map((product: any) => (
          <ProductCard
            key={product.id}
            id={Number(product.id) || product.id}
            name={product.name}
            sku={product.sku || product.id}
            price={Number(product.price) || 0}
            imageUrl={product.imageUrl || product.url}
            stock={typeof product.quantity === "number" ? product.quantity : Number(product.stock || product.quantity || 0)}
            onAddToCart={() => onAddToCart && onAddToCart(product)}
            onWishlist={() => onWishlist && onWishlist(product)}
          />
        ))
      )}
    </div>
  );
}

