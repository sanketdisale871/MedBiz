import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckCircle, FileText, ArrowRight } from "lucide-react";
import { Link, useRoute } from "wouter";

export default function OrderConfirmation() {
  const [match, params] = useRoute("/order-confirmation/:id");
  const id = params?.id;

  return (
    <Layout>
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-6 shadow-xl border-t-4 border-t-green-500">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-in zoom-in duration-300">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-bold font-display">Order Confirmed!</h1>
            <p className="text-muted-foreground">
              Thank you for your business. Your order <span className="font-mono font-bold text-foreground">#{id}</span> has been received.
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 text-sm text-left space-y-2 border border-border">
            <p><span className="text-muted-foreground">Status:</span> <span className="font-semibold text-primary">Pending Approval</span></p>
            <p><span className="text-muted-foreground">Confirmation Email:</span> <span className="font-semibold">admin@pharmacy.com</span></p>
            <p><span className="text-muted-foreground">Expected Ship Date:</span> <span className="font-semibold">Tomorrow</span></p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <Button variant="outline" className="w-full">
              <FileText className="w-4 h-4 mr-2" />
              Download Invoice
            </Button>
            <Link href="/orders">
              <Button className="w-full btn-primary">
                View Order
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
