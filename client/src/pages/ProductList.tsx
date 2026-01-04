import { Layout } from "@/components/Layout";
import { ProductCard } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useProducts } from "@/hooks/use-products";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { Filter, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ProductList() {
  const { data: products, isLoading } = useProducts();
  const { addToCart } = useCart();
  const { addToWishlist } = useWishlist();
  const { toast } = useToast();

  const handleAddToCart = (product: any) => {
    addToCart.mutate({
      productId: product.id,
      quantity: 1,
      userId: 1 // In real app, derived from session
    });
  };

  const handleWishlist = (product: any) => {
    if (!product || !product.id) {
      toast({ variant: "destructive", title: "Error", description: "Invalid product data." });
      return;
    }
    addToWishlist.mutate(product.id, {
      onSuccess: () => {
        toast({ title: "Added to Wishlist", description: `${product.name} is now saved.` });
      }
    });
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Filters */}
        <div className="w-full md:w-72 space-y-8 shrink-0">
          <Card className="border-border/60 shadow-sm p-6 space-y-8">
            <div className="space-y-4">
              <h3 className="font-bold text-base">Categories</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Therapeutic Class</Label>
                  <Select defaultValue="all">
                    <SelectTrigger className="rounded-lg h-10">
                      <SelectValue placeholder="All Classes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Classes</SelectItem>
                      <SelectItem value="analgesic">Analgesic</SelectItem>
                      <SelectItem value="antibiotic">Antibiotic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Dosage Form</Label>
                  <Select defaultValue="all">
                    <SelectTrigger className="rounded-lg h-10">
                      <SelectValue placeholder="All Forms" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Forms</SelectItem>
                      <SelectItem value="tablet">Tablet</SelectItem>
                      <SelectItem value="capsule">Capsule</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Brand</Label>
                  <Select defaultValue="all">
                    <SelectTrigger className="rounded-lg h-10">
                      <SelectValue placeholder="All Brands" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Brands</SelectItem>
                      <SelectItem value="pfizer">Pfizer</SelectItem>
                      <SelectItem value="novartis">Novartis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border/60">
              <h3 className="font-bold text-base">Advanced Filters</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">SKU</Label>
                  <Input placeholder="Enter SKU" className="h-10 rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Product ID</Label>
                  <Input placeholder="Enter Product ID" className="h-10 rounded-lg" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Price Range</Label>
                  <div className="flex gap-2">
                    <Input placeholder="Min" className="h-10 rounded-lg" />
                    <Input placeholder="Max" className="h-10 rounded-lg" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-semibold uppercase text-muted-foreground">Availability</Label>
                  <Select defaultValue="instock">
                    <SelectTrigger className="rounded-lg h-10">
                      <SelectValue placeholder="In Stock" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="instock">In Stock</SelectItem>
                      <SelectItem value="outofstock">Out of Stock</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Button className="w-full btn-primary rounded-xl h-11 font-semibold mt-4">
              Apply Filters
            </Button>
          </Card>
        </div>

        {/* Product Grid */}
        <div className="flex-1 space-y-6">
          {/* Header & Search */}
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border border-border shadow-sm">
            <p className="text-sm text-muted-foreground">Showing <span className="font-bold text-foreground">1-12</span> of 100 products</p>
            <Button className="btn-primary rounded-lg h-10 px-6 font-semibold ml-auto hidden sm:flex">
              Bulk Order
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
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
                      onWishlist={() => handleWishlist(product)}
                    />
                  ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
