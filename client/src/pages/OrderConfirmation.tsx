import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import { Link, useRoute } from "wouter";

export default function OrderConfirmation() {
  const [, params] = useRoute("/order-confirmation/:id");
  const id = params?.id;

  return (
    <Layout>
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <Card className="max-w-2xl w-full p-12 text-center space-y-8 shadow-sm border-border">
          <div className="w-24 h-24 bg-white border-4 border-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-14 h-14 text-green-500" strokeWidth={3} />
          </div>
          
          <div className="space-y-4">
            <h1 className="text-4xl font-black text-gray-900">Order Confirmed</h1>
            <p className="text-xl text-muted-foreground">
              Your order has been placed with Order ID: <span className="font-bold text-gray-900">#{id}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Button variant="secondary" className="bg-primary text-white hover:bg-primary/90 h-12 px-8 rounded-lg font-bold text-lg w-full sm:w-48">
              Raise Ticket
            </Button>
            <Link href={`/orders/${id}`}>
              <Button variant="secondary" className="bg-primary text-white hover:bg-primary/90 h-12 px-8 rounded-lg font-bold text-lg w-full sm:w-48">
                View Details
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
