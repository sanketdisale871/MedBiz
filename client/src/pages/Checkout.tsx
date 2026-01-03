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
  
  const discount = 15.00;
  const shipping = 5.00;
  const gst = subtotal * 0.18;
  const total = subtotal - discount + shipping + gst;

  const form = useForm<InsertOrder>({
    resolver: zodResolver(insertOrderSchema),
    defaultValues: {
      userId: 1, // Mock user ID
      poNumber: "",
      billToCode: "",
    }
  });

  const onSubmit = (data: InsertOrder) => {
    const payload = {
      ...data,
      total: total.toFixed(2),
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

             <Card className="border-border shadow-sm">
               <CardHeader className="bg-gray-50/50 border-b"><CardTitle className="text-lg">Purchase Order (PO) Details</CardTitle></CardHeader>
               <CardContent className="space-y-4 p-6">
                 <div className="space-y-2">
                   <Label>PO Number</Label>
                   <Input placeholder="Enter PO number" className="h-10 rounded-lg" {...form.register("poNumber")} />
                 </div>
                 <div className="space-y-2">
                   <Label>Bill To Code</Label>
                   <Input placeholder="Enter buyer code" className="h-10 rounded-lg" {...form.register("billToCode")} />
                 </div>
                 <div className="space-y-2">
                   <Label>Upload PO Document</Label>
                   <div className="flex gap-2">
                      <Button type="button" variant="outline" className="bg-gray-100 h-10 px-4 rounded-lg font-bold border-border">Choose File</Button>
                      <span className="text-sm text-muted-foreground self-center">No file chosen</span>
                   </div>
                 </div>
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
                 <span className="text-muted-foreground">Subtotal:</span>
                 <span className="font-bold text-gray-900">${subtotal.toFixed(2)}</span>
               </div>
               <div className="flex justify-between text-sm text-red-600">
                 <span>Discount:</span>
                 <span className="font-bold">-${discount.toFixed(2)}</span>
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
