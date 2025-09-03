import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getAdminDashboardStats, getPendingItems } from "@/api/admin";
import {
  Users,
  ShoppingCart,
  Package,
  MessageSquare,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Database,
  RefreshCw,
} from "lucide-react";

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingItems, setPendingItems] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      console.log("AdminDashboard: Fetching dashboard data...");

      // Fetch data with individual error handling
      const [statsResponse, pendingResponse] = await Promise.allSettled([
        getAdminDashboardStats(),
        getPendingItems(),
      ]);

      // Handle stats response
      if (statsResponse.status === "fulfilled") {
        console.log("AdminDashboard: Stats response:", statsResponse.value);
        if (statsResponse.value?.success) {
          setStats(statsResponse.value.data.stats);
        } else {
          console.error(
            "AdminDashboard: Stats request failed:",
            statsResponse.value
          );
        }
      } else {
        console.error(
          "AdminDashboard: Stats request rejected:",
          statsResponse.reason
        );
      }

      // Handle pending items response
      if (pendingResponse.status === "fulfilled") {
        console.log(
          "AdminDashboard: Pending items response:",
          pendingResponse.value
        );
        if (pendingResponse.value?.success) {
          setPendingItems(pendingResponse.value.data);
        } else {
          console.error(
            "AdminDashboard: Pending items request failed:",
            pendingResponse.value
          );
        }
      } else {
        console.error(
          "AdminDashboard: Pending items request rejected:",
          pendingResponse.reason
        );
      }

      // Check if both failed
      if (
        statsResponse.status === "rejected" &&
        pendingResponse.status === "rejected"
      ) {
        setError(
          "Failed to fetch dashboard data. Please check your connection and try again."
        );
      }
    } catch (error) {
      console.error("AdminDashboard: Error fetching dashboard data:", error);
      setError(
        error.message ||
          "An unexpected error occurred while fetching dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (action) => {
    console.log("AdminDashboard: Quick action clicked:", action);

    switch (action) {
      case "add-product":
        navigate("/admin/products");
        break;
      case "view-customers":
        navigate("/admin/customers");
        break;
      case "support-center":
        navigate("/admin/support");
        break;
      case "analytics":
        navigate("/admin/reports");
        break;
      default:
        console.log("AdminDashboard: Unknown quick action:", action);
    }
  };

  const formatCurrency = (value) => {
    if (!value) return "Rs. 0";
    return `Rs. ${value.toLocaleString()}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your B2B commerce platform
          </p>
        </div>
        <Button
          onClick={fetchDashboardData}
          disabled={loading}
          variant="outline"
          className="flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
            <Button
              variant="link"
              className="p-0 h-auto ml-2"
              onClick={fetchDashboardData}
            >
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Customers
            </CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {stats?.totalCustomers || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              +{stats?.newCustomersThisMonth || 0} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {stats?.totalOrders || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              +{stats?.newOrdersThisMonth || 0} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Products
            </CardTitle>
            <Package className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {stats?.totalProducts || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.activeProducts || 0} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(stats?.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.revenueGrowth > 0 ? "+" : ""}
              {stats?.revenueGrowth || 0}% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Items */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-600" />
              Pending Quotes
            </CardTitle>
            <CardDescription>Quotes awaiting your attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-4 text-yellow-600">
              {pendingItems?.pendingQuotes?.length || 0}
            </div>
            <div className="space-y-2">
              {pendingItems?.pendingQuotes?.length > 0 ? (
                pendingItems.pendingQuotes.slice(0, 3).map((quote) => (
                  <div
                    key={quote._id}
                    className="flex justify-between items-center py-2 px-3 bg-yellow-50 rounded-lg border"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {quote.quoteNumber || `Quote #${quote._id.slice(-6)}`}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {quote.userId?.firstName} {quote.userId?.lastName}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className="border-yellow-300 text-yellow-700"
                    >
                      Pending
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No pending quotes
                </p>
              )}
            </div>
            {pendingItems?.pendingQuotes?.length > 3 && (
              <Button
                variant="link"
                className="p-0 h-auto mt-2 text-yellow-600"
                onClick={() => navigate("/admin/quotes")}
              >
                View all {pendingItems.pendingQuotes.length} quotes
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-blue-600" />
              Processing Orders
            </CardTitle>
            <CardDescription>Orders currently being processed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-4 text-blue-600">
              {pendingItems?.processingOrders?.length || 0}
            </div>
            <div className="space-y-2">
              {pendingItems?.processingOrders?.length > 0 ? (
                pendingItems.processingOrders.slice(0, 3).map((order) => (
                  <div
                    key={order._id}
                    className="flex justify-between items-center py-2 px-3 bg-blue-50 rounded-lg border"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">
                        {order.orderNumber || `Order #${order._id.slice(-6)}`}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {order.userId?.firstName} {order.userId?.lastName}
                      </span>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-blue-100 text-blue-700"
                    >
                      Processing
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No processing orders
                </p>
              )}
            </div>
            {pendingItems?.processingOrders?.length > 3 && (
              <Button
                variant="link"
                className="p-0 h-auto mt-2 text-blue-600"
                onClick={() => navigate("/admin/orders")}
              >
                View all {pendingItems.processingOrders.length} orders
              </Button>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-red-600" />
              Unread Messages
            </CardTitle>
            <CardDescription>
              Customer messages requiring response
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-4 text-red-600">
              {pendingItems?.unreadMessages?.length || 0}
            </div>
            <div className="space-y-2">
              {pendingItems?.unreadMessages?.length > 0 ? (
                pendingItems.unreadMessages.slice(0, 3).map((message) => (
                  <div
                    key={message._id}
                    className="flex justify-between items-center py-2 px-3 bg-red-50 rounded-lg border"
                  >
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="text-sm font-medium truncate">
                        {message.senderId?.firstName}{" "}
                        {message.senderId?.lastName}
                      </span>
                      <span className="text-xs text-muted-foreground truncate">
                        {message.content}
                      </span>
                    </div>
                    <Badge variant="destructive" className="ml-2 flex-shrink-0">
                      New
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                  No unread messages
                </p>
              )}
            </div>
            {pendingItems?.unreadMessages?.length > 3 && (
              <Button
                variant="link"
                className="p-0 h-auto mt-2 text-red-600"
                onClick={() => navigate("/admin/support")}
              >
                View all {pendingItems.unreadMessages.length} messages
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Recent Activity Summary */}
      {stats && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Overview</CardTitle>
            <CardDescription>Key metrics at a glance</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {stats.totalOrders > 0
                    ? formatCurrency(
                        (stats.totalRevenue || 0) / stats.totalOrders
                      )
                    : "Rs. 0"}
                </div>
                <div className="text-sm text-muted-foreground">
                  Avg Order Value
                </div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {stats.activeProducts || 0}
                </div>
                <div className="text-sm text-muted-foreground">
                  Active Products
                </div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {stats.newCustomersThisMonth || 0}
                </div>
                <div className="text-sm text-muted-foreground">
                  New Customers
                </div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {stats.revenueGrowth || 0}%
                </div>
                <div className="text-sm text-muted-foreground">
                  Revenue Growth
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Button
            className="h-20 flex flex-col gap-2 hover:bg-primary/10"
            variant="outline"
            onClick={() => handleQuickAction("add-product")}
          >
            <Package className="h-6 w-6" />
            <span>Manage Products</span>
          </Button>
          <Button
            className="h-20 flex flex-col gap-2 hover:bg-primary/10"
            variant="outline"
            onClick={() => handleQuickAction("view-customers")}
          >
            <Users className="h-6 w-6" />
            <span>View Customers</span>
          </Button>
          <Button
            className="h-20 flex flex-col gap-2 hover:bg-primary/10"
            variant="outline"
            disabled="True"
            onClick={() => handleQuickAction("support-center")}
          >
            <MessageSquare className="h-6 w-6" />
            <span>Support Center</span>
          </Button>
          <Button
            className="h-20 flex flex-col gap-2 hover:bg-primary/10"
            variant="outline"
            onClick={() => handleQuickAction("analytics")}
          >
            <TrendingUp className="h-6 w-6" />
            <span>Reports & Analytics</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
