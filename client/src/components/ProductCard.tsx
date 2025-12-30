import { Heart, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  id: number;
  name: string;
  sku: string;
  price: number;
  imageUrl?: string;
  stock: number;
  onAddToCart: () => void;
  onWishlist: () => void;
}

export function ProductCard({ id, name, sku, price, imageUrl, stock, onAddToCart, onWishlist }: ProductCardProps) {
  return (
    <Card className="group overflow-hidden border border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-300 bg-white rounded-xl">
      <Link href={`/products/${id}`} className="cursor-pointer">
        <div className="relative aspect-square bg-gray-50 flex items-center justify-center p-6 overflow-hidden">
          {stock < 10 && stock > 0 && (
            <Badge className="absolute top-3 left-3 bg-orange-500 hover:bg-orange-600 z-10">Low Stock</Badge>
          )}
          {stock === 0 && (
            <Badge variant="destructive" className="absolute top-3 left-3 z-10">Out of Stock</Badge>
          )}
          
          {/* Use Unsplash image with fallback */}
          {/* medicinal bottle pills pharmacy */}
          <img 
            src={imageUrl || "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&q=80&w=400&h=400"} 
            alt={name}
            className="object-contain w-full h-full mix-blend-multiply group-hover:scale-105 transition-transform duration-500"
          />
          
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button 
              size="icon" 
              variant="secondary" 
              className="rounded-full shadow-md bg-white hover:bg-gray-50 text-gray-500 hover:text-red-500"
              onClick={(e) => {
                e.preventDefault();
                onWishlist();
              }}
            >
              <Heart className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Link>

      <div className="p-4">
        <div className="mb-2">
          <p className="text-xs font-mono text-muted-foreground">SKU: {sku}</p>
          <Link href={`/products/${id}`}>
            <h3 className="font-semibold text-foreground text-lg truncate hover:text-primary transition-colors cursor-pointer" title={name}>
              {name}
            </h3>
          </Link>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">Price / Unit</span>
            <span className="text-xl font-bold text-primary">${price.toFixed(2)}</span>
          </div>
          
          <Button 
            size="sm" 
            className="rounded-full px-4 bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20"
            onClick={onAddToCart}
            disabled={stock === 0}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Add
          </Button>
        </div>
      </div>
    </Card>
  );
}
