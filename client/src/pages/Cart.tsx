import { Layout } from "@/components/Layout";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Cart() {
  const { cartItems, isLoading, removeFromCart } = useCart();
  
  // Calculate totals
  const subtotal = cartItems?.reduce((acc: number, item: any) => {
    return acc + (Number(item.product.price) * item.quantity);
  }, 0) || 0;
  
  const tax = subtotal * 0.1; // 10% tax example
  const total = subtotal + tax;

  return (
    <Layout>
      <div className="space-y-8">
        <h1 className="text-3xl font-display font-bold">Shopping Cart</h1>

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
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items Table */}
            <div className="flex-1">
              <Card className="border-border/60 shadow-sm">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-6 w-[400px]">Product</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {cartItems?.map((item: any) => (
                        <TableRow key={item.id}>
                          <TableCell className="pl-6">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center shrink-0">
                                <img 
                                  src={item.product.imageUrl || "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=100"} 
                                  alt={item.product.name}
                                  className="w-8 h-8 object-contain mix-blend-multiply"
                                />
                              </div>
                              <span className="font-medium">{item.product.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm font-mono">{item.product.sku}</TableCell>
                          <TableCell>${Number(item.product.price).toFixed(2)}</TableCell>
                          <TableCell>
                            <div className="flex items-center border border-border rounded-lg w-fit">
                              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none"><Minus className="w-3 h-3" /></Button>
                              <span className="w-8 text-center text-sm">{item.quantity}</span>
                              <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none"><Plus className="w-3 h-3" /></Button>
                            </div>
                          </TableCell>
                          <TableCell className="font-bold">${(Number(item.product.price) * item.quantity).toFixed(2)}</TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
                              onClick={() => removeFromCart.mutate(item.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>

            {/* Summary Sidebar */}
            <div className="w-full lg:w-96 shrink-0 space-y-6">
              <Card className="p-6 border-border shadow-md bg-white">
                <h3 className="text-xl font-bold mb-6 border-b border-border pb-4">Order Summary</h3>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Estimated Tax (10%)</span>
                    <span className="font-medium">${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between pt-4 border-t border-border">
                    <span className="text-lg font-bold">Total</span>
                    <span className="text-lg font-bold text-primary">${total.toFixed(2)}</span>
                  </div>
                </div>
                
                <Link href="/checkout">
                  <Button className="w-full h-12 text-lg btn-primary rounded-xl">
                    Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                
                <div className="mt-4 text-center">
                  <Link href="/products" className="text-sm text-muted-foreground hover:text-primary underline">
                    Or Continue Shopping
                  </Link>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
