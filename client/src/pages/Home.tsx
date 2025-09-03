import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/useToast";
import {
  getDashboardStats,
  getFeaturedProducts,
  getRecentOrders,
} from "@/api/dashboard";
import {
  ShoppingCart,
  DollarSign,
  FileText,
  Package,
  TrendingUp,
  TrendingDown,
  Plus,
  MessageSquare,
} from "lucide-react";

export function Home() {
  const [stats, setStats] = useState<any>(null);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    console.log("Home: Component mounted, fetching dashboard data");
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      console.log("Home: Starting to fetch dashboard data");
      setLoading(true);

      console.log("Home: Fetching dashboard stats...");
      const statsResponse = await getDashboardStats();
      console.log("Home: Dashboard stats response:", statsResponse);

      if (statsResponse.success) {
        setStats(statsResponse.data.stats);
        console.log("Home: Stats set successfully:", statsResponse.data.stats);
      } else {
        console.error("Home: Stats response not successful:", statsResponse);
      }

      console.log("Home: Fetching featured products...");
      const productsResponse = await getFeaturedProducts();
      console.log("Home: Featured products response:", productsResponse);

      if (productsResponse.success) {
        setFeaturedProducts(productsResponse.data.products || []);
        console.log(
          "Home: Featured products set successfully:",
          productsResponse.data.products
        );
      } else {
        console.error(
          "Home: Products response not successful:",
          productsResponse
        );
      }

      console.log("Home: Fetching recent orders...");
      const ordersResponse = await getRecentOrders();
      console.log("Home: Recent orders response:", ordersResponse);

      if (ordersResponse.success) {
        setRecentOrders(ordersResponse.data.orders || []);
        console.log(
          "Home: Recent orders set successfully:",
          ordersResponse.data.orders
        );
      } else {
        console.error("Home: Orders response not successful:", ordersResponse);
      }
    } catch (error: any) {
      console.error("Home: Error fetching dashboard data:", error);
      console.error("Home: Error message:", error.message);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch dashboard data",
        variant: "destructive",
      });
    } finally {
      console.log("Home: Finished fetching dashboard data");
      setLoading(false);
    }
  };

  if (loading) {
    console.log("Home: Rendering loading state");
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  console.log("Home: Rendering dashboard with stats:", stats);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome to your B2B commerce dashboard
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link to="/products">
              <Plus className="mr-2 h-4 w-4" />
              New Order
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalOrders || 0}</div>
            <p className="text-xs text-muted-foreground flex items-center">
              {stats?.monthlyGrowth >= 0 ? (
                <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
              )}
              {stats?.monthlyGrowth || 0}% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              Rs. {stats?.totalSpent?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground flex items-center">
              {stats?.yearlyGrowth >= 0 ? (
                <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
              )}
              {stats?.yearlyGrowth || 0}% from last year
            </p>
          </CardContent>
        </Card>

        {/* <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Quotes
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.pendingQuotes || 0}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting approval</p>
          </CardContent>
        </Card> */}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Products
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.activeProducts || 0}
            </div>
            <p className="text-xs text-muted-foreground">Available for order</p>
          </CardContent>
        </Card>
      </div>

      {/* Featured Products */}
      <Card>
        <CardHeader>
          <CardTitle>Featured Products</CardTitle>
          <CardDescription>
            Popular items for your business needs
          </CardDescription>
        </CardHeader>

        <CardContent>
          {featuredProducts.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {featuredProducts.map((product) => (
                <Link
                  key={product._id}
                  to={`/products/${product._id}`}
                  className="block"
                >
                  <div className="border rounded-lg p-4 hover:bg-accent transition-colors">
                    <img
                      src={
                        product.image || "https://via.placeholder.com/200x200"
                      }
                      alt={product.name}
                      className="w-full h-32 object-cover rounded mb-2"
                    />
                    <h3 className="font-semibold">{product.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {product.description}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="font-bold">Rs. {product.price}</span>
                      <Badge variant="secondary">Min: {product.minOrder}</Badge>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">
              No featured products available
            </p>
          )}
        </CardContent>
      </Card>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Orders</CardTitle>
          <CardDescription>Your latest order activity</CardDescription>
        </CardHeader>
        <CardContent>
          {recentOrders.length > 0 ? (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div>
                    <p className="font-semibold">{order.orderNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">
                      Rs. {order.totalAmount?.toLocaleString()}
                    </p>
                    <Badge
                      variant={
                        order.status === "completed"
                          ? "default"
                          : order.status === "processing"
                          ? "secondary"
                          : order.status === "pending"
                          ? "outline"
                          : "destructive"
                      }
                    >
                      {order.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No recent orders</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
