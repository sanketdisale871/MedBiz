import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useOrders } from "@/hooks/use-orders";
import { AlertTriangle, CheckCircle, Clock, FileText, ArrowRight, TrendingUp } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: orders, isLoading } = useOrders();

  const stats = [
    { title: "Total Orders", value: "156", icon: CheckCircle, color: "text-green-500", bg: "bg-green-100" },
    { title: "Pending Approval", value: "3", icon: Clock, color: "text-orange-500", bg: "bg-orange-100" },
    { title: "Monthly Spend", value: "$12,450", icon: TrendingUp, color: "text-primary", bg: "bg-purple-100" },
  ];

  return (
    <Layout>
      <div className="space-y-8">
        
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-gray-900">Blue Wall Drug Management</h1>
            <p className="text-muted-foreground">Professional Procurement : MedBiz</p>
          </div>
          <Link href="/products">
            <Button className="btn-primary rounded-xl px-6">
              Create New Order <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        {/* Alerts Section */}
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center gap-4 text-orange-800">
          <AlertTriangle className="w-6 h-6 shrink-0" />
          <div>
            <p className="font-bold">Attention Needed</p>
            <p className="text-sm">2 Invoices are pending payment. Please review to avoid shipment delays.</p>
          </div>
          <Button variant="outline" size="sm" className="ml-auto border-orange-300 hover:bg-orange-100 text-orange-900">Review</Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, i) => (
            <Card key={i} className="border-border/60 shadow-sm hover:shadow-md transition-all">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-full ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Orders Table */}
        <Card className="border-border/60 shadow-sm overflow-hidden min-h-[400px]">
          <CardHeader className="bg-gray-50/50 border-b border-border/60 px-6 py-4 flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold">Recent Orders</CardTitle>
            <Link href="/orders" className="text-sm text-primary font-medium hover:underline">View All</Link>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-6">Order ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="text-right pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Skeleton Loading or Real Data */}
                {isLoading ? (
                  Array(5).fill(0).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div></TableCell>
                      <TableCell><div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div></TableCell>
                      <TableCell><div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div></TableCell>
                      <TableCell><div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div></TableCell>
                      <TableCell><div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div></TableCell>
                      <TableCell><div className="h-4 bg-gray-200 rounded w-12 ml-auto animate-pulse"></div></TableCell>
                    </TableRow>
                  ))
                ) : (
                  orders?.map((order: any) => (
                    <TableRow key={order.id} className="hover:bg-gray-50/50 cursor-pointer transition-colors">
                      <TableCell className="font-medium pl-6 text-primary">#{order.id}</TableCell>
                      <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={order.status === 'Delivered' ? 'default' : 'secondary'}
                          className={order.status === 'Delivered' ? 'bg-green-100 text-green-700 hover:bg-green-200' : ''}
                        >
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-bold">${order.total}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                           <span className={`w-2 h-2 rounded-full ${order.paymentStatus === 'Paid' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                           {order.paymentStatus}
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button variant="ghost" size="icon" title="Invoice">
                          <FileText className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
                {/* Fallback empty state */}
                {!isLoading && (!orders || orders.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                      No recent orders found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
