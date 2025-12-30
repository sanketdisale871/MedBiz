import { Link, useLocation } from "wouter";
import { 
  Home, 
  ShoppingCart, 
  Package, 
  Search, 
  Heart, 
  LifeBuoy, 
  Settings, 
  Menu, 
  LogOut,
  Bell,
  User
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout } = useAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navItems = [
    { icon: Home, label: "Dashboard", href: "/dashboard" },
    { icon: Package, label: "Orders", href: "/orders" },
    { icon: Search, label: "Products", href: "/products" },
    { icon: Heart, label: "Wishlist", href: "/wishlist" },
    { icon: LifeBuoy, label: "Support", href: "/support" },
    { icon: Settings, label: "Settings", href: "/settings" },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full text-sidebar-foreground">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-xl font-display font-bold flex flex-col">
          <span className="text-white">Blue Wall Drug</span>
          <span className="text-secondary text-sm">Management : MedBiz</span>
        </h1>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            <div
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group",
                location === item.href
                  ? "bg-sidebar-primary text-sidebar-primary-foreground font-semibold shadow-md"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white"
              )}
            >
              <item.icon className={cn("w-5 h-5", location === item.href ? "text-sidebar-primary-foreground" : "text-sidebar-foreground/70 group-hover:text-white")} />
              {item.label}
            </div>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <Button 
          variant="ghost" 
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-white"
          onClick={() => logout.mutate()}
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-72 bg-[#4C1D95] border-r border-white/10 shadow-xl fixed h-full z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetContent side="left" className="p-0 bg-sidebar border-r-sidebar-border w-72">
          <SidebarContent />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <main className="flex-1 md:ml-72 flex flex-col min-h-screen">
        {/* Header */}
        <header className="h-16 bg-[#4C1D95] border-b border-white/10 px-4 md:px-8 flex items-center justify-between sticky top-0 z-20 shadow-md backdrop-blur-sm bg-purple-900/90">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="md:hidden text-white" onClick={() => setIsMobileOpen(true)}>
              <Menu className="w-5 h-5" />
            </Button>
            <div className="relative hidden md:block w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
              <input 
                placeholder="Search products, orders..." 
                className="w-full pl-10 pr-4 py-2 rounded-full border border-white/20 bg-white/10 text-white placeholder:text-white/60 focus:bg-white/20 focus:ring-2 focus:ring-white/20 focus:border-white/40 outline-none transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative text-white/80 hover:text-white hover:bg-white/10">
                <ShoppingCart className="w-5 h-5" />
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-secondary text-secondary-foreground border-2 border-purple-900">2</Badge>
              </Button>
            </Link>
            
            <Button variant="ghost" size="icon" className="text-white/80 hover:text-white hover:bg-white/10 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-purple-900"></span>
            </Button>

            <div className="h-8 w-[1px] bg-white/20 mx-1"></div>

            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-white">Dr. Smith</p>
                <p className="text-xs text-white/60">Pharma Corp</p>
              </div>
              <Avatar className="h-9 w-9 border border-white/20 cursor-pointer">
                <AvatarImage src="https://github.com/shadcn.png" />
                <AvatarFallback className="bg-white/10 text-white">DS</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-4 md:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto animate-in fade-in duration-500 slide-in-from-bottom-2">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
