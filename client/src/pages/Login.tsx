import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const { login } = useAuth();
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormData) => {
    login.mutate(data);
  };

  return (
    <div className="min-h-screen w-full flex bg-gray-50">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex w-1/2 bg-sidebar items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-sidebar via-purple-800 to-indigo-900 opacity-90"></div>
        {/* Abstract shapes */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
           <svg viewBox="0 0 100 100" className="w-full h-full fill-white">
             <circle cx="20" cy="20" r="15" />
             <circle cx="80" cy="80" r="20" />
           </svg>
        </div>
        
        <div className="relative z-10 text-white max-w-lg">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-8 border border-white/20">
             <span className="text-4xl">💊</span>
          </div>
          <h1 className="text-5xl font-display font-bold mb-6 leading-tight">
            Professional Medical Supply Chain
          </h1>
          <p className="text-xl text-purple-100 font-light">
            Streamline your pharmacy procurement with our trusted B2B platform. Fast, reliable, and compliant.
          </p>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12">
        <Card className="w-full max-w-md p-8 shadow-2xl border-border/50 bg-white rounded-2xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-2 font-display">Welcome Back</h2>
            <p className="text-muted-foreground">Sign in to your business account</p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username">Email or Phone</Label>
              <Input
                id="username"
                type="text"
                placeholder="admin@pharmacy.com"
                className="h-12 rounded-xl bg-gray-50 border-gray-200 focus:ring-primary focus:border-primary transition-all"
                {...form.register("username")}
              />
              {form.formState.errors.username && (
                <p className="text-sm text-red-500">{form.formState.errors.username.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <a href="#" className="text-sm font-medium text-primary hover:text-primary/80">Forgot Password?</a>
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                className="h-12 rounded-xl bg-gray-50 border-gray-200 focus:ring-primary focus:border-primary transition-all"
                {...form.register("password")}
              />
              {form.formState.errors.password && (
                <p className="text-sm text-red-500">{form.formState.errors.password.message}</p>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 text-lg rounded-xl btn-primary font-semibold"
              disabled={login.isLoading}
            >
              {login.isLoading ? "Signing In..." : "Sign In"}
            </Button>

            {login.isError && (
              <p className="text-sm text-red-500 mt-2">{(login.error as Error)?.message ?? 'Login failed'}</p>
            )}

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-sm uppercase">
                <span className="bg-white px-2 text-muted-foreground">Or</span>
              </div>
            </div>

            <div className="text-center text-sm">
              <span className="text-muted-foreground">New Business? </span>
              <Link href="/register" className="font-bold text-primary hover:underline">
                Register Your Pharmacy
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
