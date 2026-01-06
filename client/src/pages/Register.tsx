import { useForm } from "react-hook-form";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { type InsertUser } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";
import { UploadCloud } from "lucide-react";

export default function Register() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<InsertUser>({
    resolver: zodResolver(insertUserSchema),
  });

  const onSubmit = async (data: InsertUser) => {
    setIsSubmitting(true);
    try {
      const payload = {
        custName: data.username,
        custCompanyName: data.companyName,
        custAddress: data.companyAddress,
        custEmail: data.contactEmail,
        custPassword: data.password,
      };

      const res = await fetch("http://localhost:8080/customers/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Registration failed with status ${res.status}`);
      }

      // Optionally clear form or navigate
      form.reset();
      alert("Registration successful!");
    } catch (err) {
      console.error(err);
      alert("Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 p-4">
      <Card className="w-full max-w-2xl p-8 shadow-2xl border-border/50 bg-white rounded-2xl">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2 font-display">Create Business Account</h2>
          <p className="text-muted-foreground">Join our network of verified pharmacies</p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="companyName">Pharmacy / Company Name</Label>
              <Input
                id="companyName"
                placeholder="City Care Pharmacy"
                className="h-12 rounded-xl"
                {...form.register("companyName")}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="username">Username (Login ID)</Label>
              <Input
                id="username"
                placeholder="citycare_admin"
                className="h-12 rounded-xl"
                {...form.register("username")}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="contactEmail">Contact Email</Label>
              <Input
                id="contactEmail"
                type="email"
                placeholder="orders@citycare.com"
                className="h-12 rounded-xl"
                {...form.register("contactEmail")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                className="h-12 rounded-xl"
                {...form.register("password")}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="companyAddress">Business Address</Label>
            <Input
              id="companyAddress"
              placeholder="123 Health St, Medical District, NY"
              className="h-12 rounded-xl"
              {...form.register("companyAddress")}
            />
          </div>
{/* 
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer">
            <UploadCloud className="w-10 h-10 text-muted-foreground mb-3" />
            <p className="font-medium text-gray-700">Upload Business License</p>
            <p className="text-sm text-muted-foreground">PDF, JPG, or PNG (Max 5MB)</p>
            {/* Mock input - in real app would handle file upload */}
            {/* <input type="file" className="hidden" />
          </div>
           */}

          <Button 
            type="submit" 
            className="w-full h-12 text-lg rounded-xl btn-primary font-semibold mt-4"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating Account..." : "Register Account"}
          </Button>

          <div className="text-center text-sm pt-4">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link href="/login" className="font-bold text-primary hover:underline">
              Login Here
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
