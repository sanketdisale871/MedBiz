import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import ProductList from "@/pages/ProductList";
import Cart from "@/pages/Cart";
import Checkout from "@/pages/Checkout";
import OrderConfirmation from "@/pages/OrderConfirmation";
import Settings from "@/pages/Settings";
import MyOrders from "@/pages/MyOrders";
import OrderDetails from "@/pages/OrderDetails";
import ProductDetails from "@/pages/ProductDetails";

// In a real app, this would wrap protected routes
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  // Simple check for now, ideally check auth context
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Protected Routes */}
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/products">
        <ProtectedRoute component={ProductList} />
      </Route>
      <Route path="/products/:id">
        <ProtectedRoute component={ProductDetails} />
      </Route>
      <Route path="/cart">
        <ProtectedRoute component={Cart} />
      </Route>
      <Route path="/checkout">
        <ProtectedRoute component={Checkout} />
      </Route>
      <Route path="/order-confirmation/:id" component={OrderConfirmation} />
      
      {/* Placeholder routes for navigation links to avoid 404s on demo */}
      <Route path="/orders">
        <ProtectedRoute component={MyOrders} />
      </Route>
      <Route path="/orders/:id">
        <ProtectedRoute component={OrderDetails} />
      </Route>
      <Route path="/wishlist">
        <ProtectedRoute component={ProductList} />
      </Route>
      <Route path="/support">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={Settings} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
