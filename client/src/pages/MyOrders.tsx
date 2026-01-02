import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOrders } from "@/hooks/use-orders";
import { FileText, RotateCcw, Search, Calendar } from "lucide-react";
import { Link } from "wouter";

export default function MyOrders() {
  const { data: orders, isLoading } = useOrders();

  const recentOrders = orders?.filter((o: any) => o.status !== 'Delivered') || [];
  const pastOrders = orders?.filter((o: any) => o.status === 'Delivered') || [];

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-gray-900">My Orders</h1>
          <p className="text-muted-foreground">Manage and track your procurement history</p>
        </div>

        {/* Filters */}
        <Card className="border-border/60 shadow-sm">
          <CardContent className="p-4 flex flex-wrap items-end gap-4">
            <div className="space-y-2 flex-1 min-w-[200px]">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Filter by Status</label>
              <Select defaultValue="all">
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 flex-1 min-w-[200px]">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Filter by Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="date" className="pl-10 rounded-xl" />
              </div>
            </div>
            <Button className="btn-primary rounded-xl px-8 h-10">Apply Filters</Button>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold px-1">Recent Orders</h2>
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent bg-gray-50/50">
                    <TableHead className="pl-6">Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Track Order</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead className="text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={7} className="h-24 text-center">Loading orders...</TableCell></TableRow>
                  ) : recentOrders.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="h-24 text-center text-muted-foreground">No recent orders.</TableCell></TableRow>
                  ) : (
                    recentOrders.map((order: any) => (
                      <TableRow key={order.id} className="hover:bg-gray-50/50 transition-colors">
                        <TableCell className="font-medium pl-6 text-primary hover:underline cursor-pointer">
                          <Link href={`/orders/${order.id}`}>#{order.id}</Link>
                        </TableCell>
                        <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="bg-purple-100 text-purple-700">{order.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="link" className="p-0 h-auto text-primary text-sm font-medium">Track Order</Button>
                        </TableCell>
                        <TableCell className="font-bold">${order.total}</TableCell>
                        <TableCell>
                          <Badge variant={order.paymentStatus === 'Paid' ? 'default' : 'destructive'} className={order.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                            {order.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right pr-6 space-x-2">
                          <Button variant="outline" size="sm" className="rounded-lg h-8 border-border text-xs"><FileText className="w-3 h-3 mr-1" /> Invoice PDF</Button>
                          <Button variant="secondary" size="sm" className="rounded-lg h-8 text-xs bg-primary text-white hover:bg-primary/90"><RotateCcw className="w-3 h-3 mr-1" /> Reorder</Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Past Orders */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold px-1">Past Orders</h2>
          <Card className="border-border/60 shadow-sm overflow-hidden">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent bg-gray-50/50">
                    <TableHead className="pl-6">Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Track Order</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Payment Status</TableHead>
                    <TableHead className="text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={7} className="h-24 text-center">Loading orders...</TableCell></TableRow>
                  ) : pastOrders.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="h-24 text-center text-muted-foreground">No past orders.</TableCell></TableRow>
                  ) : (
                    pastOrders.map((order: any) => (
                      <TableRow key={order.id} className="hover:bg-gray-50/50 transition-colors opacity-80">
                        <TableCell className="font-medium pl-6 text-primary hover:underline cursor-pointer">
                           <Link href={`/orders/${order.id}`}>#{order.id}</Link>
                        </TableCell>
                        <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">{order.status}</Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground italic">Delivered</span>
                        </TableCell>
                        <TableCell className="font-bold">${order.total}</TableCell>
                        <TableCell>
                          <span className="text-sm font-medium text-green-600">Paid</span>
                        </TableCell>
                        <TableCell className="text-right pr-6 space-x-2">
                          <Button variant="outline" size="sm" className="rounded-lg h-8 border-border text-xs"><FileText className="w-3 h-3 mr-1" /> Invoice PDF</Button>
                          <Button variant="secondary" size="sm" className="rounded-lg h-8 text-xs bg-primary text-white hover:bg-primary/90"><RotateCcw className="w-3 h-3 mr-1" /> Reorder</Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
