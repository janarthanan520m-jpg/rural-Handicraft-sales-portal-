import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import ArtisanProfile from "./pages/ArtisanProfile";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import AdminProducts from "./pages/AdminProducts";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Salesman from "./pages/Salesman";
import Profile from "./pages/Profile";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { getSession } from "@/lib/session";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/artisans/:slug"} component={ArtisanProfile} />
      <Route path={"/products"} component={Products} />
      <Route path={"/products/:slug"} component={ProductDetails} />
      <Route path={"/cart"} component={Cart} />
      <Route path={"/login"} component={Login} />
      <Route path={"/admin"} component={Admin} />
      <Route path={"/admin/products"} component={AdminProducts} />
      <Route path={"/salesman"} component={Salesman} />
      <Route path={"/profile"} component={Profile} />
      <Route path={"/checkout"} component={Checkout} />
      <Route path={"/orders"} component={Orders} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function GlobalLoginGate() {
  const [location, navigate] = useLocation();
  const session = getSession();
  const loginRoute = location === "/login";

  useEffect(() => {
    if (!loginRoute && !session) navigate("/login", { replace: true });
  }, [loginRoute, navigate, session]);

  if (!loginRoute && !session) {
    return <div className="grid min-h-screen place-items-center bg-[#f7efe2] text-sm font-bold text-[#3d2c27]">Redirecting to secure login…</div>;
  }
  return <Router />;
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <GlobalLoginGate />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
