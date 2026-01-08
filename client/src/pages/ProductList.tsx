import { Layout } from "@/components/Layout";
import Product from "@/components/Product";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useProducts } from "@/hooks/use-products";
import { useCart } from "@/hooks/use-cart";
import { useWishlist } from "@/hooks/use-wishlist";
import { useUser } from "@/hooks/use-user";
import { Filter, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import React from "react";

export default function ProductList() {
  const { data: products, isLoading } = useProducts();
  const { addToCart } = useCart();
  const { addToWishlist } = useWishlist();
  const { toast } = useToast();
  const { user } = useUser();
  const [addingIds, setAddingIds] = React.useState<Set<number>>(new Set());

  // derive numeric id from stored user shape
  const userId = (() => {
    if (!user) return undefined;
    return user.custId || user.cust_id || user.id || user.customerId || undefined;
  })();

  const handleAddToCart = async (product: any) => {
    if (!product) {
      toast({ variant: "destructive", title: "Error", description: "Invalid product data." });
      return;
    }
    console.log("Product : "+ JSON.stringify(product));
//     const pid = Number(product?.id ?? product?.productId ?? product?.product_id ?? 0) || 1;
    const pid = product?.id ?? product?.productId ?? product?.product_id;
//     console.log("pid: +"+ pid);
    if (!pid) {
      toast({ variant: "destructive", title: "Add to cart failed", description: "Missing product id for selected product." });
      return;
    }
    if (addingIds.has(pid)) return; // already adding
    setAddingIds((s) => new Set(s).add(pid));

    try {
      const payload: any = { productId: pid, quantity: 1 };
      if (userId) payload.userId = userId;
      console.debug('[ProductList] addToCart payload', payload, 'product object', product);
      await addToCart.mutateAsync(payload as any);
      toast({ title: 'Added to cart' });
    } catch (err: any) {
      console.error('[ProductList] addToCart failed', err);
      // show more detailed message when available
      const message = err?.message || String(err);
      toast({ variant: 'destructive', title: 'Add to cart failed', description: message });
    } finally {
      setAddingIds((s) => {
        const next = new Set(s);
        next.delete(pid);
        return next;
      });
    }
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

          <div className="grid grid-cols-1 sm:grid-cols-0 lg:grid-cols-1 xl:grid-cols-1 gap-6">
            {/* Use the shared Product component which renders the grid and handles loading state */}
            <Product
              products={products}
              isLoading={isLoading}
              onAddToCart={(product: any) => handleAddToCart(product)}
              onWishlist={(product: any) => handleWishlist(product)}
            />
          </div>
        </div>
      </div>
    </Layout>
  );
}
