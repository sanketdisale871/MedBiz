import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useProduct } from "@/hooks/use-products";
import { useCart } from "@/hooks/use-cart";
import { FileText, ShoppingCart, Heart, CheckCircle2, AlertCircle } from "lucide-react";
import { useRoute, Link } from "wouter";
import { useState } from "react";
import { useUser } from "@/hooks/use-user";
import React from "react";

export default function ProductDetails() {
  const [, params] = useRoute("/products/:id");
  const productId = Number(params?.id);
  const { data: product, isLoading } = useProduct(productId);
  const { addToCart } = useCart();
  const { user } = useUser();
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = React.useState(false);

  const userId = (() => {
    if (!user) return undefined;
    return user.custId || user.cust_id || user.id || user.customerId || undefined;
  })();

  if (isLoading) return <Layout><div className="flex items-center justify-center h-full">Loading product...</div></Layout>;
  if (!product) return <Layout><div className="flex items-center justify-center h-full">Product not found.</div></Layout>;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900">Product Details: {product.name}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Product Image */}
          <Card className="lg:col-span-5 border-border shadow-sm overflow-hidden flex items-center justify-center bg-gray-50 min-h-[400px]">
            <div className="w-48 h-48 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center text-gray-400">
              <span className="text-6xl">💊</span>
            </div>
          </Card>

          {/* Right: Info & Actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
                <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest">SKU: {product.sku}</p>
              </div>
              
              <div className="flex items-center gap-2">
                <p className="text-4xl font-black text-primary">${Number(product.price).toFixed(2)} /</p>
                <span className="text-muted-foreground text-sm font-medium">per pack</span>
              </div>

              <div className="flex items-center gap-4 pt-4">
                <div className="flex items-center border rounded-xl overflow-hidden h-12">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-4 hover:bg-gray-100 transition-colors">-</button>
                  <input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} className="w-12 text-center outline-none font-bold" />
                  <button onClick={() => setQty(qty + 1)} className="px-4 hover:bg-gray-100 transition-colors">+</button>
                </div>
                <Button 
                  className="btn-primary flex-1 h-12 rounded-xl text-lg font-bold"
                  onClick={async () => {
                    if (adding) return;
                    setAdding(true);
                    try {
                      const payload: any = { productId: product.id, quantity: qty };
                      if (userId) payload.userId = userId;
                      await addToCart.mutateAsync(payload);
                    } catch (e) {
                      // handled in hook
                    } finally {
                      setAdding(false);
                    }
                  }}
                  disabled={adding}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" /> Add to Cart
                </Button>
                <Button variant="outline" size="icon" className="h-12 w-12 rounded-xl border-border">
                  <Heart className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Specifications Card */}
            <Card className="border-border shadow-sm">
              <CardHeader className="bg-gray-50/50 border-b py-3">
                <CardTitle className="text-base font-bold">Specifications</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="grid grid-cols-2">
                  <div className="p-4 border-r border-b">
                    <p className="text-xs font-bold text-muted-foreground uppercase">Formulation</p>
                    <p className="font-semibold">{product.dosageForm}</p>
                  </div>
                  <div className="p-4 border-b">
                    <p className="text-xs font-bold text-muted-foreground uppercase">Size</p>
                    <p className="font-semibold">{product.specifications?.size || "N/A"}</p>
                  </div>
                  <div className="p-4 border-r">
                    <p className="text-xs font-bold text-muted-foreground uppercase">Therapeutic Class</p>
                    <p className="font-semibold">{product.therapeuticClass}</p>
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-bold text-muted-foreground uppercase">Compliance Tags</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      <Badge variant="secondary" className="bg-green-100 text-green-700 text-[10px]">GMP Certified</Badge>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-[10px]">FDA Approved</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Description Card */}
            <Card className="border-border shadow-sm">
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {product.description || "No description available for this product."}
                </p>
              </CardContent>
            </Card>

            {/* Availability */}
            <Card className="border-border shadow-sm bg-gray-50/50">
              <CardContent className="p-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-bold text-sm">Real-time Stock</p>
                    <p className="text-xs text-green-600 font-semibold">In Stock ({product.stock} packs available)</p>
                  </div>
                </div>
                <Button variant="link" className="text-primary font-bold text-xs p-0 h-auto underline">
                  <FileText className="w-4 h-4 mr-1" /> Download Datasheet (PDF)
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
