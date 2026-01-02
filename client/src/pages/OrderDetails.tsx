import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useOrder } from "@/hooks/use-orders";
import { FileText, RotateCcw, Package, Truck, ArrowLeft } from "lucide-react";
import { Link, useRoute } from "wouter";

export default function OrderDetails() {
  const [, params] = useRoute("/orders/:id");
  const { data: order, isLoading } = useOrder(Number(params?.id));

  if (isLoading) return <Layout><div className="flex items-center justify-center h-full">Loading order details...</div></Layout>;
  if (!order) return <Layout><div className="flex items-center justify-center h-full">Order not found.</div></Layout>;

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center gap-4">
          <Link href="/orders">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-gray-200">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-display font-bold text-gray-900">Order Details - #{order.id}</h1>
            <p className="text-muted-foreground">Order Date: {new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-border shadow-sm">
              <CardHeader className="bg-gray-50/50 border-b border-border/60">
                <CardTitle className="text-lg">Products in Order</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-6">Product Name</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Price per Unit</TableHead>
                      <TableHead className="text-right pr-6">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {/* Mocked for now as schema handles order items separately */}
                    <TableRow>
                      <TableCell className="pl-6 font-medium">Sample Pharmaceutical Product A</TableCell>
                      <TableCell>2</TableCell>
                      <TableCell>$50.00</TableCell>
                      <TableCell className="text-right pr-6 font-bold">$100.00</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="pl-6 font-medium">Sample Pharmaceutical Product B</TableCell>
                      <TableCell>1</TableCell>
                      <TableCell>$50.00</TableCell>
                      <TableCell className="text-right pr-6 font-bold">$50.00</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardHeader className="bg-gray-50/50 border-b border-border/60">
                <CardTitle className="text-lg">Order Tracking</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                 <div className="flex items-start gap-6">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Truck className="w-5 h-5 text-primary" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-lg">In Transit</p>
                      <p className="text-sm text-muted-foreground">Shipment Status: Handed over to logistics partner on 2024-07-22. ETA: 2 days.</p>
                      <Button variant="link" className="p-0 h-auto text-primary font-semibold text-sm mt-2 flex items-center gap-1">
                         <Package className="w-4 h-4" /> Track Shipment
                      </Button>
                    </div>
                 </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Summary */}
          <div className="space-y-6">
             <Card className="border-border shadow-sm bg-purple-50/30">
                <CardContent className="p-6 space-y-6">
                   <div className="space-y-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Order Date</span>
                        <span className="font-medium">{new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Order Status</span>
                        <Badge className="bg-purple-100 text-purple-700">{order.status}</Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Payment Status</span>
                        <span className="font-bold text-green-600">Paid</span>
                      </div>
                   </div>
                   
                   <div className="pt-4 border-t border-purple-100 space-y-2">
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total Amount</span>
                        <span className="text-primary">${order.total}</span>
                      </div>
                   </div>

                   <div className="pt-6 space-y-3">
                      <Button variant="outline" className="w-full rounded-xl border-border bg-white font-semibold">
                         <FileText className="w-4 h-4 mr-2" /> Invoice PDF
                      </Button>
                      <Button className="w-full btn-primary rounded-xl font-semibold">
                         <RotateCcw className="w-4 h-4 mr-2" /> Reorder
                      </Button>
                   </div>
                </CardContent>
             </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
