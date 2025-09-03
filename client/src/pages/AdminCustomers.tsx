import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/useToast";
import { getAdminCustomers, getAdminCustomerDetails } from "@/api/admin";
import {
  Users,
  Search,
  Eye,
  Mail,
  Building,
  ShoppingCart,
  MessageSquare,
  Star,
  Calendar,
  DollarSign,
  Package,
  AlertCircle,
} from "lucide-react";

export function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const { toast } = useToast();

  const ITEMS_PER_PAGE = 20;

  useEffect(() => {
    fetchCustomers();
  }, [currentPage, searchTerm]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("AdminCustomers: Fetching customers with params:", {
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        search: searchTerm,
      });

      const response = await getAdminCustomers(
        currentPage,
        ITEMS_PER_PAGE,
        searchTerm
      );
      console.log("AdminCustomers: API response:", response);

      if (response.success) {
        if (Array.isArray(response.data.customers)) {
          setCustomers(response.data.customers);
          setTotalCustomers(response.data.totalCustomers || 0);
          setTotalPages(response.data.totalPages || 1);
          console.log(
            "AdminCustomers: Set customers:",
            response.data.customers.length
          );
        } else {
          console.error(
            "AdminCustomers: response.data.customers is not an array:",
            response.data.customers
          );
          setError("Invalid response format: customers data is not an array");
          setCustomers([]);
        }
      } else {
        console.error("AdminCustomers: API call failed:", response.message);
        setError(response.message || "Failed to fetch customers");
        setCustomers([]);
      }
    } catch (error: any) {
      console.error("AdminCustomers: Error fetching customers:", error);
      setError(error.message || "Failed to fetch customers");
      setCustomers([]);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch customers",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerDetails = async (customerId: string) => {
    try {
      setDetailsLoading(true);
      console.log("AdminCustomers: Fetching customer details for:", customerId);

      const response = await getAdminCustomerDetails(customerId);
      console.log("AdminCustomers: Customer details response:", response);

      if (response.success) {
        setCustomerDetails(response.data);
      } else {
        setError(response.message || "Failed to fetch customer details");
        toast({
          title: "Error",
          description: response.message || "Failed to fetch customer details",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("AdminCustomers: Error fetching customer details:", error);
      setError(error.message || "Failed to fetch customer details");
      toast({
        title: "Error",
        description: error.message || "Failed to fetch customer details",
        variant: "destructive",
      });
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleViewCustomer = (customer: any) => {
    console.log("AdminCustomers: Viewing customer:", customer._id);
    setSelectedCustomer(customer);
    fetchCustomerDetails(customer._id);
  };

  const handleSearch = (value: string) => {
    console.log("AdminCustomers: Search term updated:", value);
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const formatDate = (dateString: string) => {
    return dateString
      ? new Date(dateString).toLocaleDateString("en-LK")
      : "N/A";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      currencyDisplay: "symbol",
    }).format(amount || 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-6 w-6" />
          <h1 className="text-2xl font-bold">Customer Management</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-8 w-64"
            />
          </div>
        </div>
      </div>

      {/* Customer Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Customers
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active This Month
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                customers.filter((c) =>
                  c.lastLoginAt || c.createdAt
                    ? new Date(c.lastLoginAt || c.createdAt) >
                      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                    : false
                ).length
              }
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Delivered Orders
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {customers.reduce(
                (sum, customer) => sum + (customer.orderCount || 0),
                0
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                customers.reduce(
                  (sum, customer) => sum + (customer.totalSpent || 0),
                  0
                )
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {customers.reduce(
                (sum, customer) => sum + (customer.totalReviews || 0),
                0
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customers</CardTitle>
          <CardDescription>
            Manage and view customer information
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-32 text-center">
              <AlertCircle className="h-8 w-8 text-destructive mb-2" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          ) : customers.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-center">
              <Users className="h-8 w-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                No customers found
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Total Spent</TableHead>
                    <TableHead>Reviews</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer._id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-medium">
                              {customer.firstName?.[0] || ""}
                              {customer.lastName?.[0] || ""}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium">
                              {customer.firstName || "N/A"}{" "}
                              {customer.lastName || ""}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {customer.businessType || "N/A"}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <span>{customer.companyName || "N/A"}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span>{customer.email || "N/A"}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {customer.orderCount || 0}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {formatCurrency(customer.totalSpent || 0)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {customer.totalReviews || 0}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDate(customer.createdAt)}</TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewCustomer(customer)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh]">
                            <DialogHeader>
                              <DialogTitle>Customer Details</DialogTitle>
                              <DialogDescription>
                                Detailed information about{" "}
                                {selectedCustomer?.firstName || ""}{" "}
                                {selectedCustomer?.lastName || ""}
                              </DialogDescription>
                            </DialogHeader>
                            <ScrollArea className="max-h-[60vh]">
                              {detailsLoading ? (
                                <div className="flex items-center justify-center h-32">
                                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                </div>
                              ) : customerDetails ? (
                                <div className="space-y-6">
                                  {/* Customer Info */}
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <h3 className="font-semibold mb-2">
                                        Personal Information
                                      </h3>
                                      <div className="space-y-2 text-sm">
                                        <p>
                                          <strong>Name:</strong>{" "}
                                          {customerDetails.customer.firstName ||
                                            "N/A"}{" "}
                                          {customerDetails.customer.lastName ||
                                            ""}
                                        </p>
                                        <p>
                                          <strong>Email:</strong>{" "}
                                          {customerDetails.customer.email ||
                                            "N/A"}
                                        </p>
                                        <p>
                                          <strong>Phone:</strong>{" "}
                                          {customerDetails.customer.phone ||
                                            "N/A"}
                                        </p>
                                        <p>
                                          <strong>Joined:</strong>{" "}
                                          {formatDate(
                                            customerDetails.customer.createdAt
                                          )}
                                        </p>
                                      </div>
                                    </div>
                                    <div>
                                      <h3 className="font-semibold mb-2">
                                        Business Information
                                      </h3>
                                      <div className="space-y-2 text-sm">
                                        <p>
                                          <strong>Company:</strong>{" "}
                                          {customerDetails.customer
                                            .companyName || "N/A"}
                                        </p>
                                        <p>
                                          <strong>Business Type:</strong>{" "}
                                          {customerDetails.customer
                                            .businessType || "N/A"}
                                        </p>
                                        <p>
                                          <strong>Address:</strong>{" "}
                                          {customerDetails.customer.address ||
                                            "N/A"}
                                        </p>
                                      </div>
                                    </div>
                                  </div>

                                  <Separator />

                                  {/* Stats */}
                                  <div className="grid grid-cols-3 gap-4">
                                    <div className="text-center">
                                      <div className="text-2xl font-bold">
                                        {customerDetails.stats.totalOrders || 0}
                                      </div>
                                      <div className="text-sm text-muted-foreground">
                                        Total Orders
                                      </div>
                                    </div>
                                    <div className="text-center">
                                      <div className="text-2xl font-bold">
                                        {formatCurrency(
                                          customerDetails.stats.totalSpent || 0
                                        )}
                                      </div>
                                      <div className="text-sm text-muted-foreground">
                                        Total Spent
                                      </div>
                                    </div>
                                    <div className="text-center">
                                      <div className="text-2xl font-bold">
                                        {customerDetails.stats.totalReviews ||
                                          0}
                                      </div>
                                      <div className="text-sm text-muted-foreground">
                                        Reviews
                                      </div>
                                    </div>
                                  </div>

                                  <Separator />

                                  {/* Recent Orders */}
                                  <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                                      <ShoppingCart className="h-4 w-4" />
                                      Recent Orders
                                    </h3>
                                    {customerDetails.recentOrders?.length >
                                    0 ? (
                                      <div className="space-y-2">
                                        {customerDetails.recentOrders.map(
                                          (order: any) => (
                                            <div
                                              key={order._id}
                                              className="flex items-center justify-between p-2 border rounded"
                                            >
                                              <div className="flex items-center gap-2">
                                                <Package className="h-4 w-4" />
                                                <span className="text-sm">
                                                  {order.orderNumber || "N/A"}
                                                </span>
                                                <Badge variant="outline">
                                                  {order.status || "N/A"}
                                                </Badge>
                                              </div>
                                              <div className="text-sm">
                                                {formatCurrency(
                                                  order.totalAmount || 0
                                                )}{" "}
                                                • {formatDate(order.createdAt)}
                                              </div>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    ) : (
                                      <p className="text-sm text-muted-foreground">
                                        No recent orders
                                      </p>
                                    )}
                                  </div>

                                  {/* Recent Messages */}
                                  <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                                      <MessageSquare className="h-4 w-4" />
                                      Recent Messages
                                    </h3>
                                    {customerDetails.recentMessages?.length >
                                    0 ? (
                                      <div className="space-y-2">
                                        {customerDetails.recentMessages.map(
                                          (message: any) => (
                                            <div
                                              key={message._id}
                                              className="p-2 border rounded"
                                            >
                                              <div className="text-sm">
                                                {message.content || "N/A"}
                                              </div>
                                              <div className="text-xs text-muted-foreground mt-1">
                                                {formatDate(message.createdAt)}
                                              </div>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    ) : (
                                      <p className="text-sm text-muted-foreground">
                                        No recent messages
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center py-8">
                                  <p className="text-muted-foreground">
                                    No details available
                                  </p>
                                </div>
                              )}
                            </ScrollArea>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
                    {Math.min(currentPage * ITEMS_PER_PAGE, totalCustomers)} of{" "}
                    {totalCustomers} customers
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm">
                      Page {currentPage} of {totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                      }
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
