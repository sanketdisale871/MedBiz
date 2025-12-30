import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useProducts } from "@/hooks/use-products";
import { useCart } from "@/hooks/use-cart";
import { Filter, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ProductList() {
  const { data: products, isLoading } = useProducts();
  const { addToCart } = useCart();
  const { toast } = useToast();

  const handleAddToCart = (product: any) => {
    addToCart.mutate({
      productId: product.id,
      quantity: 1,
      userId: 1 // In real app, derived from session
    });
  };

  const handleWishlist = () => {
    toast({ title: "Added to Wishlist", description: "This item is now saved." });
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className="w-full md:w-64 space-y-8 shrink-0">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Filters</h2>
            <Filter className="w-4 h-4 text-muted-foreground" />
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Categories</h3>
            <div className="space-y-2">
              {['Antibiotics', 'Pain Relief', 'Cardiovascular', 'Vitamins', 'First Aid'].map((cat) => (
                <div key={cat} className="flex items-center space-x-2">
                  <Checkbox id={cat} />
                  <Label htmlFor={cat} className="text-sm font-normal text-muted-foreground hover:text-foreground cursor-pointer">{cat}</Label>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Price Range</h3>
            <Slider defaultValue={[20]} max={500} step={1} className="w-full" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>$0</span>
              <span>$500+</span>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-sm">Brands</h3>
            <div className="space-y-2">
               {['Pfizer', 'Novartis', 'Roche', 'Generic'].map((brand) => (
                <div key={brand} className="flex items-center space-x-2">
                  <Checkbox id={brand} />
                  <Label htmlFor={brand} className="text-sm font-normal text-muted-foreground hover:text-foreground cursor-pointer">{brand}</Label>
                </div>
               ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 space-y-6">
          {/* Header & Search */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-border shadow-sm">
            <p className="text-sm text-muted-foreground">Showing <span className="font-bold text-foreground">1-12</span> of 100 products</p>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search SKU or Name..." className="pl-9 h-10 rounded-full bg-gray-50 border-border" />
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {isLoading ? (
              Array(8).fill(0).map((_, i) => (
                <div key={i} className="h-[350px] bg-white rounded-xl border border-border animate-pulse" />
              ))
            ) : (
              products?.map((product: any) => (
                <ProductCard
                  key={product.id}
                  {...product}
                  price={Number(product.price)}
                  onAddToCart={() => handleAddToCart(product)}
                  onWishlist={handleWishlist}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
