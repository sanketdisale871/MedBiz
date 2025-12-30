import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/hooks/use-cart";
import { useCreateOrder } from "@/hooks/use-orders";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertOrderSchema } from "@shared/schema";
import { type InsertOrder } from "@shared/schema";

export default function Checkout() {
  const { cartItems } = useCart();
  const createOrder = useCreateOrder();
  
  const subtotal = cartItems?.reduce((acc: number, item: any) => {
    return acc + (Number(item.product.price) * item.quantity);
  }, 0) || 0;
  
  const form = useForm<InsertOrder>({
    resolver: zodResolver(insertOrderSchema),
    defaultValues: {
      userId: 1, // Mock user ID
      poNumber: "",
      billToCode: "",
    }
  });

  const onSubmit = (data: InsertOrder) => {
    // In a real app, shipping address would be structured JSON
    const payload = {
      ...data,
      total: subtotal.toString(),
      paymentStatus: "Unpaid",
      status: "Pending",
    };
    createOrder.mutate(payload);
  };

  return (
    <Layout>
       <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto">
         {/* Checkout Form */}
         <div className="flex-1 space-y-8">
           <div className="flex items-center justify-between">
              <h1 className="text-3xl font-display font-bold">Checkout</h1>
           </div>
           
           <form id="checkout-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
             <Card>
               <CardHeader><CardTitle>Shipping Address</CardTitle></CardHeader>
               <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <Label>Street Address</Label>
                   <Input placeholder="123 Pharma Way" />
                 </div>
                 <div className="space-y-2">
                   <Label>City</Label>
                   <Input placeholder="New York" />
                 </div>
                 <div className="space-y-2">
                   <Label>State</Label>
                   <Input placeholder="NY" />
                 </div>
                 <div className="space-y-2">
                   <Label>Zip Code</Label>
                   <Input placeholder="10001" />
                 </div>
               </CardContent>
             </Card>

             <Card>
               <CardHeader><CardTitle>Payment Method</CardTitle></CardHeader>
               <CardContent className="space-y-4">
                 <div className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 border-primary bg-purple-50">
                    <div className="w-4 h-4 rounded-full border-4 border-primary"></div>
                    <div>
                      <p className="font-bold">Net-30 Credit</p>
                      <p className="text-sm text-muted-foreground">Standard B2B credit terms</p>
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

             <Card>
               <CardHeader><CardTitle>Purchase Order (PO) Details</CardTitle></CardHeader>
               <CardContent className="space-y-4">
                 <div className="space-y-2">
                   <Label>PO Number</Label>
                   <Input placeholder="PO-2024-001" {...form.register("poNumber")} />
                 </div>
                 <div className="space-y-2">
                   <Label>Bill To Code</Label>
                   <Input placeholder="BILL-123" {...form.register("billToCode")} />
                 </div>
                 <div className="space-y-2">
                   <Label>PO Document (Optional)</Label>
                   <Input type="file" className="cursor-pointer" />
                 </div>
               </CardContent>
             </Card>
           </form>
         </div>

         {/* Order Summary Side Panel */}
         <div className="w-full lg:w-96 shrink-0">
           <Card className="bg-gray-50 border-border sticky top-24">
             <CardHeader className="pb-4">
               <CardTitle>Order Summary</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
               {cartItems?.map((item: any) => (
                 <div key={item.id} className="flex justify-between text-sm">
                   <span className="text-muted-foreground">{item.quantity} x {item.product.name}</span>
                   <span className="font-medium">${(Number(item.product.price) * item.quantity).toFixed(2)}</span>
                 </div>
               ))}
               
               <Separator />
               
               <div className="flex justify-between font-bold text-lg pt-2">
                 <span>Total</span>
                 <span className="text-primary">${subtotal.toFixed(2)}</span>
               </div>
               
               <Button 
                 type="submit" 
                 form="checkout-form" 
                 className="w-full btn-primary h-12 text-lg mt-6"
                 disabled={createOrder.isPending}
               >
                 {createOrder.isPending ? "Processing..." : "Confirm Order"}
               </Button>
               
               <p className="text-xs text-center text-muted-foreground mt-4">
                 By clicking confirm, you agree to our B2B terms of service and net-30 payment terms.
               </p>
             </CardContent>
           </Card>
         </div>
       </div>
    </Layout>
  );
}
