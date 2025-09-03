import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Package,
  Search,
  Filter,
  Eye,
  Calendar,
  DollarSign,
  Truck,
  Clock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getOrders } from "@/api/orders";
import { useToast } from "@/hooks/useToast";

export function Orders() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadOrders = async () => {
    try {
      console.log("Loading orders...");
      console.log("Current statusFilter:", statusFilter);
      console.log("statusFilter type:", typeof statusFilter);

      const statusParam = statusFilter === "all" ? undefined : statusFilter;
      const response = await getOrders(statusParam);
      console.log("Orders API response:", response);
      console.log("Orders in response:", response?.orders?.length || 0);

      if (response?.success && Array.isArray(response.orders)) {
        console.log("Setting orders:", response.orders.length, "orders");
        setOrders(response.orders);
      } else {
        console.log("Invalid response structure or no orders:", response);
        setOrders([]);
      }
    } catch (error) {
      console.error("Error loading orders:", error);
      toast({
        title: "Error",
        description: "Failed to load orders",
        variant: "destructive",
      });
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered": // Changed from "completed" to match admin statuses
        return "bg-green-100 text-green-800";
      case "shipped":
        return "bg-blue-100 text-blue-800";
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      case "confirmed":
        return "bg-purple-100 text-purple-800";
      case "pending":
        return "bg-orange-100 text-orange-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getProgressPercentage = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return 20;
      case "confirmed":
        return 40;
      case "processing":
        return 60;
      case "shipped":
        return 80;
      case "delivered":
        return 100;
      case "cancelled":
        return 0;
      default:
        return 0;
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 100) return "bg-green-500";
    if (progress >= 80) return "bg-blue-500";
    if (progress >= 40) return "bg-yellow-500";
    if (progress >= 20) return "bg-orange-500";
    return "bg-red-500";
  };

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order?.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order?.productName?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  console.log("Orders component render state:", {
    loading,
    ordersLength: orders.length,
    filteredOrdersLength: filteredOrders.length,
    statusFilter,
    searchTerm,
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">My Orders</h1>
        </div>
        <div className="grid gap-4">
          {Array.from({ length: 3 }, (_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Orders</h1>
          <p className="text-muted-foreground">Track and manage your orders</p>
        </div>
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          <span className="font-medium">{filteredOrders.length} Orders</span>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                console.log(
                  "Status filter changed to:",
                  value,
                  "type:",
                  typeof value
                );
                setStatusFilter(value);
              }}
            >
              <SelectTrigger className="w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No orders found</h3>
            <p className="text-muted-foreground mb-4">
              {orders.length === 0
                ? "You haven't placed any orders yet"
                : "No orders match your current filters"}
            </p>
            <Button onClick={() => navigate("/products")}>
              Browse Products
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filteredOrders.map((order) => (
            <Card
              key={order?._id}
              className="hover:shadow-lg transition-shadow"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={
                          order?.productImage ||
                          "https://via.placeholder.com/64"
                        }
                        alt={order?.productName || "Product"}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.target.src = "https://via.placeholder.com/64";
                        }}
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">
                        {order?.orderNumber || "N/A"}
                      </h3>
                      <p className="text-muted-foreground">
                        {order?.productName || "N/A"}
                      </p>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {order?.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "Unknown Date"}
                        </div>
                        <div className="flex items-center gap-1">
                          <Package className="h-3 w-3" />
                          Qty: {order?.quantity || 0}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={getStatusColor(order?.status)}>
                        {order?.status || "Unknown"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-lg font-bold">
                      Rs. {order?.totalAmount?.toFixed(2) || "0.00"}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">
                      {getProgressPercentage(order?.status)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(
                        getProgressPercentage(order?.status)
                      )}`}
                      style={{
                        width: `${getProgressPercentage(order?.status)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Order Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Color</p>
                    <p className="font-medium">
                      {order?.customization?.color || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Size</p>
                    <p className="font-medium">
                      {order?.customization?.size || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Logo</p>
                    <p className="font-medium">
                      {order?.customization?.logo ? "Yes" : "No"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tracking</p>
                    <p className="font-medium">
                      {order?.trackingNumber || "Not available"}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/orders/${order?._id}`)}
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    View Details
                  </Button>
                  {order?.trackingNumber && (
                    <Button variant="outline" size="sm">
                      <Truck className="h-4 w-4 mr-2" />
                      Track Order
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
