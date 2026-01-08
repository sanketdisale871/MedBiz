import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useCart } from "@/hooks/use-cart";
import { useCreateOrder } from "@/hooks/use-orders";
import { useUser } from "@/hooks/use-user";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertOrderSchema } from "@shared/schema";
import { type InsertOrder } from "@shared/schema";
import React from "react";

export default function Checkout() {
  const { cartItems } = useCart();
  const { user } = useUser();
  const createOrder = useCreateOrder();
  
  const [productMap, setProductMap] = React.useState<Record<string, any>>({});
  const BASE_API = (import.meta.env?.VITE_API_URL as string) || 'http://localhost:8080';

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
  
  const subtotal = cartItems?.reduce((acc: number, item: any) => {
    const sku = item.productSku || item.sku || item.product?.sku || item.product?.id || '';
    const product = productMap[sku];
    const price = Number(product?.price ?? item.price ?? item.productPrice ?? item.product?.price ?? 0);
    const quantity = Number(item.quantity ?? 1);
    return acc + (price * quantity);
  }, 0) || 0;
  
  const discount = 15.00;
  const shipping = 5.00;
  const gst = subtotal * 0.18;
  const total = subtotal - discount + shipping + gst;
  
  // Calculate total items count
  const totalItems = cartItems?.reduce((acc: number, item: any) => {
    return acc + (Number(item.quantity ?? 1));
  }, 0) || 0;

  const form = useForm<InsertOrder>({
    resolver: zodResolver(insertOrderSchema),
    defaultValues: {
      userId: user?.custId || user?.cust_id || user?.id || user?.customerId || 1, // Use logged-in user ID or default to 1
      poNumber: "",
      billToCode: "",
    }
  });

  const onSubmit = (data: InsertOrder) => {
    // Get user ID from user data or fallback to form/user data
    const userId = user?.custId || user?.cust_id || user?.id || user?.customerId || data.userId || 1;
    
    const payload = {
      ...data,
      userId: userId, // Ensure user ID is included
      total: total.toFixed(2),
      paymentStatus: "Unpaid",
      status: "Pending",
    };
    
    
    console.debug('[Checkout] Submitting order:', payload);
    console.debug('[Checkout] Cart items:', cartItems);
    console.debug('[Checkout] Product map:', productMap);
    console.debug('[Checkout] Calculated totals:', { subtotal, discount, shipping, gst, total });
    
    createOrder.mutate(payload);
  };

  return (
    <Layout>
       <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto">
         {/* Checkout Form */}
         <div className="flex-1 space-y-8">
           <div className="flex items-center justify-between">
              <h1 className="text-3xl font-display font-bold">Checkout Process</h1>
           </div>
           
           <form id="checkout-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
             <Card className="border-border shadow-sm">
               <CardHeader className="bg-gray-50/50 border-b"><CardTitle className="text-lg">Shipping Address</CardTitle></CardHeader>
               <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6">
                 <div className="space-y-2 md:col-span-2">
                   <Label>Address Line 1</Label>
                   <Input placeholder="Enter address line 1" className="h-10 rounded-lg" />
                 </div>
                 <div className="space-y-2 md:col-span-2">
                   <Label>Address Line 2</Label>
                   <Input placeholder="Enter address line 2 (optional)" className="h-10 rounded-lg" />
                 </div>
                 <div className="space-y-2">
                   <Label>City</Label>
                   <Input placeholder="Enter city" className="h-10 rounded-lg" />
                 </div>
                 <div className="space-y-2">
                   <Label>Zip Code</Label>
                   <Input placeholder="Enter zip code" className="h-10 rounded-lg" />
                 </div>
                 <div className="space-y-2 md:col-span-2">
                   <Label>Country</Label>
                   <Input placeholder="Enter country" className="h-10 rounded-lg" />
                 </div>
               </CardContent>
             </Card>

              {/* Cart Items Review */}
              <Card className="border-border shadow-sm">
                <CardHeader className="bg-gray-50/50 border-b">
                  <CardTitle className="text-lg">Order Items</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {cartItems?.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No items in cart
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="pl-6">Product Name</TableHead>
                          <TableHead>SKU</TableHead>
                          <TableHead className="text-center">Quantity</TableHead>
                          <TableHead className="text-right pr-6">Total Price</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {cartItems?.map((item: any) => {
                          const sku = item.productSku || item.sku || item.product?.sku || item.product?.id || '';
                          const product = productMap[sku];
                          const unitPrice = Number(product?.price ?? item.price ?? item.productPrice ?? item.product?.price ?? 0);
                          const quantity = Number(item.quantity ?? 1);
                          const totalPrice = unitPrice * quantity;
                          const itemName = product?.name ?? item.name ?? item.productName ?? item.product_name ?? 'Unknown Product';
                          
                          return (
                            <TableRow key={item.id}>
                              <TableCell className="pl-6 font-medium">{itemName}</TableCell>
                              <TableCell className="font-mono text-xs">{sku}</TableCell>
                              <TableCell className="text-center">{quantity}</TableCell>
                              <TableCell className="text-right pr-6">
                                <div>
                                  <div className="font-medium">${totalPrice.toFixed(2)}</div>
                                  <div className="text-xs text-muted-foreground">${unitPrice.toFixed(2)} each</div>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>

             <Card className="border-border shadow-sm">
               <CardHeader className="bg-gray-50/50 border-b"><CardTitle className="text-lg">Payment Method</CardTitle></CardHeader>
               <CardContent className="space-y-4 p-6">
                 <div className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 border-primary bg-purple-50">
                    <div className="w-4 h-4 rounded-full border-4 border-primary"></div>
                    <div>
                      <p className="font-bold">Standard B2B credit terms</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4 p-4 border rounded-lg cursor-not-allowed opacity-50">
                    <div className="w-4 h-4 rounded-full border"></div>
                    <div>
                      <p className="font-bold">Credit/Debit Card</p>
                      <p className="text-sm text-muted-foreground">Coming soon</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-4 p-4 border rounded-lg cursor-not-allowed opacity-50">
                    <div className="w-4 h-4 rounded-full border"></div>
                    <div>
                      <p className="font-bold">ACH / Wire Transfer</p>
                      <p className="text-sm text-muted-foreground">Coming soon</p>
                    </div>
                 </div>
               </CardContent>
             </Card>
           </form>
         </div>

         {/* Order Summary Side Panel */}
         <div className="w-full lg:w-96 shrink-0">
           <Card className="bg-white border-border shadow-sm sticky top-24">
             <CardHeader className="bg-gray-50/50 border-b pb-4">
               <CardTitle className="text-lg">Order Summary</CardTitle>
             </CardHeader>
             <CardContent className="p-6 space-y-4">
               <div className="flex justify-between text-sm">
                 <span className="text-muted-foreground">Items ({totalItems}):</span>
                 <span className="font-bold text-gray-900">${subtotal.toFixed(2)}</span>
               </div>
              
               <div className="flex justify-between text-sm">
                 <span className="text-muted-foreground">Shipping:</span>
                 <span className="font-bold text-gray-900">${shipping.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-muted-foreground">GST (18%):</span>
                 <span className="font-bold text-gray-900">${gst.toFixed(2)}</span>
               </div>
               
               <Separator className="bg-gray-200" />
               
               <div className="flex justify-between font-bold text-xl pt-2">
                 <span>Total:</span>
                 <span className="text-primary">${total.toFixed(2)}</span>
               </div>
               
               <Button 
                 type="submit" 
                 form="checkout-form" 
                 className="w-full btn-primary h-12 text-lg mt-6 rounded-lg font-bold"
                 disabled={createOrder.isPending}
               >
                 {createOrder.isPending ? "Processing..." : "Confirm Order"}
               </Button>
             </CardContent>
           </Card>
         </div>
       </div>
    </Layout>
  );
}
