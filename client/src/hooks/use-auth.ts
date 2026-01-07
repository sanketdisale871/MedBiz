import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertUser } from "@shared/routes";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

// Since there's no /api/me endpoint in the schema provided, 
// we will manage auth state via local storage or assume session cookie works.
// For a real app, you'd want a useUser hook.

export function useAuth() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationFn: async (credentials: any) => {
      // Allow overriding the login URL via env for different backends.
      // Defaults to the external backend at http://localhost:8080/login
      const loginUrl = (import.meta.env.VITE_BACKEND_LOGIN_URL as string) || "http://localhost:8080/login";

      // Map form credentials -> backend payload. Backend (Quarkus) expects `email`/`password`.
      const payload = {
        email: credentials.email ?? credentials.username,
        username: credentials.username,
        password: credentials.password,
      };

      const res = await fetch(loginUrl, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });

      // Try to parse any JSON body for success or error details
      const text = await res.text();
      let json: any = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch (e) {
        json = null;
      }

      if (!res.ok) {
        const message = json?.message || json?.error || text || `HTTP ${res.status}`;
        if (res.status === 401) throw new Error(message || "Invalid credentials");
        throw new Error(message || "Login failed");
      }

      return json;
    },
    onSuccess: (user) => {
      // Persist user info in localStorage so other pages (Settings) can access it
      try {
        localStorage.setItem('currentUser', JSON.stringify(user));
      } catch (e) {
        // ignore storage errors
      }

      toast({
        title: "Welcome back!",
        description: `Logged in as ${user.username}`,
      });
      setLocation("/dashboard");
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Login failed",
        description: error.message,
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      const res = await fetch(api.auth.register.path, {
        method: api.auth.register.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Registration failed");
      }

      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Registration successful",
        description: "Please login with your new account.",
      });
      setLocation("/login");
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: error.message,
      });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await fetch(api.auth.logout.path, { method: "POST" });
      try { localStorage.removeItem('currentUser'); } catch (e) {}
    },
    onSuccess: () => {
      setLocation("/login");
      toast({ title: "Logged out successfully" });
    },
  });

  return {
    login: loginMutation,
    register: registerMutation,
    logout: logoutMutation,
  };
}
