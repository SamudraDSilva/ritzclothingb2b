import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./components/ui/theme-provider";
import { Toaster } from "./components/ui/toaster";
import { AuthProvider } from "./contexts/AuthContext";
import { CartProvider } from "./contexts/CartContext";
import { ChatProvider } from "./contexts/ChatContext";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";
import { BlankPage } from "./pages/BlankPage";
import { Home } from "./pages/Home";
import { Products } from "./pages/Products";
import { ProductDetail } from "./pages/ProductDetail";
import { Cart } from "./pages/Cart";
import { Orders } from "./pages/Orders";
import { Profile } from "./pages/Profile";
import { ContactUs } from "./pages/ContactUs";
import { AboutUs } from "./pages/AboutUs";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AdminProducts } from "./pages/AdminProducts";
import { AdminSupport } from "./pages/AdminSupport";
import { AdminCustomers } from "./pages/AdminCustomers";
import { AdminQuotes } from "./pages/AdminQuotes";
import { AdminOrders } from "./pages/AdminOrders";
import { AdminReports } from "./pages/AdminReports";
import { AdminReviews } from "./pages/AdminReviews";
import { useEffect } from "react";

function App() {
  useEffect(() => {
    // Add global error handler
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      console.error("Unhandled promise rejection:", event.reason);
    };

    const handleError = (event: ErrorEvent) => {
      console.error("Global error:", event.error);
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    window.addEventListener("error", handleError);

    return () => {
      window.removeEventListener(
        "unhandledrejection",
        handleUnhandledRejection
      );
      window.removeEventListener("error", handleError);
    };
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <ChatProvider>
          <ThemeProvider defaultTheme="light" storageKey="ui-theme">
            <Router>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Layout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AboutUs />} />
                  <Route path="products" element={<Products />} />
                  <Route path="dashboard" element={<Home />} />
                  <Route path="products/:id" element={<ProductDetail />} />
                  <Route path="cart" element={<Cart />} />
                  <Route path="orders" element={<Orders />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="contact" element={<ContactUs />} />
                  <Route path="about" element={<AboutUs />} />
                  <Route path="admin" element={<AdminDashboard />} />
                  <Route path="admin/products" element={<AdminProducts />} />
                  <Route path="admin/support" element={<AdminSupport />} />
                  <Route path="admin/customers" element={<AdminCustomers />} />
                  <Route path="admin/quotes" element={<AdminQuotes />} />
                  <Route path="admin/orders" element={<AdminOrders />} />
                  <Route path="admin/reports" element={<AdminReports />} />
                  <Route path="admin/reviews" element={<AdminReviews />} />
                </Route>
                <Route path="*" element={<BlankPage />} />
              </Routes>
            </Router>
            <Toaster />
          </ThemeProvider>
        </ChatProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
