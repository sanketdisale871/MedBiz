import { Layout } from "@/components/Layout";
import { useCart } from "@/hooks/use-cart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Plus, Minus, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Cart() {
  const { cartItems, isLoading, removeFromCart, updateQuantity } = useCart();
  
  // Calculate totals
  const subtotal = cartItems?.reduce((acc: number, item: any) => {
    return acc + (Number(item.product.price) * item.quantity);
  }, 0) || 0;
  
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
                      <TableHead className="pl-6">SKU</TableHead>
                      <TableHead>Product ID</TableHead>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Price Tier</TableHead>
                      <TableHead className="text-right pr-6">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cartItems?.map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell className="pl-6 font-mono text-xs">{item.product.sku}</TableCell>
                        <TableCell className="font-mono text-xs">PID{item.product.id.toString().padStart(3, '0')}</TableCell>
                        <TableCell className="font-medium">{item.product.name}</TableCell>
                        <TableCell>
                          <div className="flex items-center border border-border rounded-lg w-fit">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded-none"
                              onClick={() => updateQuantity.mutate({ itemId: item.id, quantity: Math.max(1, item.quantity - 1) })}
                            >
                              <Minus className="w-3 h-3" />
                            </Button>
                            <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 rounded-none"
                              onClick={() => updateQuantity.mutate({ itemId: item.id, quantity: item.quantity + 1 })}
                            >
                              <Plus className="w-3 h-3" />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell>${Number(item.product.price).toFixed(2)}/pack</TableCell>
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
                    ))}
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
                <div className="flex justify-between text-sm text-red-600">
                  <span>Discount (Tiered Pricing)</span>
                  <span className="font-medium">-${discount.toFixed(2)}</span>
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
