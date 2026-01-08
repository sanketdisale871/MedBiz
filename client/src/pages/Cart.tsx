import { Layout } from "@/components/Layout";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useUser } from "@/hooks/use-user";
import React from "react";

export default function Cart() {
  const { cartItems, isLoading, removeFromCart, updateQuantity } = useCart();
  const { user } = useUser();

  const [productMap, setProductMap] = React.useState<Record<string, any>>({});
  const BASE_API = (import.meta.env?.VITE_API_URL as string) || 'http://localhost:8080';

  React.useEffect(() => {
    // Log whenever cartItems change
    console.debug('[Cart] cartItems changed', cartItems);
  }, [cartItems]);

  // Fetch product details for all SKUs present in cartItems
  React.useEffect(() => {
    let cancelled = false;
    async function loadProducts() {
      if (!cartItems || cartItems.length === 0) return;
      // collect unique SKUs
      const skus = Array.from(new Set(cartItems.map((it: any) => it.productSku || it.sku || it.product?.sku || it.product?.id).filter(Boolean)));
      const missing = skus.filter(sku => !productMap[sku]);
      if (missing.length === 0) return;

      try {
        const fetches = missing.map(async (sku) => {
          try {
            const url = `${BASE_API.replace(/\/$/, '')}/api/products/${sku}`;
            const res = await fetch(url);
            if (!res.ok) return { sku, product: null };
            const product = await res.json();
            return { sku, product };
          } catch (e) {
            return { sku, product: null };
          }
        });
        const results = await Promise.all(fetches);
        if (cancelled) return;
        setProductMap(prev => {
          const next = { ...prev };
          for (const r of results) {
            if (r.product) next[r.sku] = r.product;
          }
          return next;
        });
      } catch (e) {
        // ignore
      }
    }
    loadProducts();
    return () => { cancelled = true; };
  }, [cartItems]);

  React.useEffect(() => {
    // Explicitly call backend /api/cart to verify request and headers reach server
    async function probe() {
      try {
        const sessionId = (() => {
          try {
            const raw = localStorage.getItem('currentUser');
            if (!raw) return undefined;
            const parsed = JSON.parse(raw);
            return parsed?.custId || parsed?.cust_id || parsed?.id || parsed?.customerId || undefined;
          } catch (e) { return undefined; }
        })();

        const headers: any = { 'Content-Type': 'application/json' };
        if (sessionId) headers['X-User-Id'] = String(sessionId);

        // use the same base logic as other hooks (VITE_API_URL or fallback)
        const BASE = (import.meta.env?.VITE_API_URL as string) || 'http://localhost:8080';
        const url = `${BASE.replace(/\/$/, '')}/api/cart`;

        console.debug('[Cart] probing /api/cart with headers', headers, 'url', url);
        const res = await fetch(url, { headers });
        console.debug('[Cart] probe status', res.status);
        const json = await res.text();
        console.debug('[Cart] probe body', json);
      } catch (e) {
        console.warn('[Cart] probe failed', e);
      }
    }
    probe();
  }, []);

  // Calculate totals (use productMap prices when possible)
  const subtotal = (cartItems || []).reduce((acc: number, item: any) => {
    const sku = item.productSku || item.sku || item.product?.sku || item.product?.id || '';
    const product = productMap[sku];
    const price = Number(product?.price ?? item?.product?.price ?? item.price ?? item.productPrice ?? 0) || 0;
    const quantity = Number(item?.quantity ?? 1) || 1;
    return acc + price * quantity;
  }, 0);

  const discount = 15.00;
  const gst = subtotal * 0.18;
  const total = subtotal - discount + gst;

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Cart Management</h1>
        </div>

        {isLoading ? (
          <div className="h-64 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : cartItems?.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-border">
            <p className="text-xl text-muted-foreground mb-4">Your cart is empty</p>
            <Link href="/products">
              <Button className="btn-primary">Continue Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Cart Items Table */}
            <Card className="border-border shadow-sm">
              <CardHeader className="bg-gray-50/50 border-b">
                <CardTitle className="text-lg">Review Items</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      
                      <TableHead>Product ID</TableHead>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Price Tier</TableHead>
                      <TableHead className="text-right pr-6">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cartItems?.map((item: any) => {
                        console.log("Itemsss"+item);
                      const sku = item.productSku || item.sku || item.product?.sku || item.product?.id || '';
                      const prodFromMap = productMap[sku];
                      const prod = prodFromMap ?? item?.product ?? {
                        sku: item.sku ?? item.productSku ?? '',
                        id: item.productId ?? item.product?.id ?? '',
                        name: item.name ?? item.productName ?? item.product_name ?? '',
                        price: item.price ?? item.productPrice ?? 0,
                      };
                      const qty = item?.quantity ?? 1;

                      return (
                        <TableRow key={item.id ?? `${prod.id}-${Math.random()}`}>
  
                          <TableCell className="font-mono text-xs">PID{String(prod.id).padStart(3, '0')}</TableCell>
                          <TableCell className="font-medium">{prod.name}</TableCell>
                          <TableCell>
                            <div className="flex items-center border border-border rounded-lg w-fit">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-none"
                                onClick={() => updateQuantity.mutate({ itemId: item.id, quantity: Math.max(1, qty - 1) })}
                              >
                                <Minus className="w-3 h-3" />
                              </Button>
                              <span className="w-8 text-center text-sm font-bold">{qty}</span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-none"
                                onClick={() => updateQuantity.mutate({ itemId: item.id, quantity: qty + 1 })}
                              >
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell>${Number(prod.price ?? 0).toFixed(2)}/pack</TableCell>
                          <TableCell className="text-right pr-6">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              onClick={() => removeFromCart.mutate(item.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-1" />
                              <span className="text-xs font-bold">Remove</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Summary Sidebar */}
            <Card className="border-border shadow-sm">
              <CardHeader className="bg-gray-50/50 border-b">
                <CardTitle className="text-lg">Price Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">GST (18%)</span>
                  <span className="font-medium">${gst.toFixed(2)}</span>
                </div>
                <div className="pt-4 border-t flex justify-between items-center">
                  <span className="text-xl font-bold">Total:</span>
                  <span className="text-2xl font-black text-primary">${total.toFixed(2)}</span>
                </div>
                <div className="pt-8 flex justify-center">
                  <Link href="/checkout">
                    <Button className="btn-primary w-64 h-12 rounded-lg font-bold text-lg">
                      Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}
