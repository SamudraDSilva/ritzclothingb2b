import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/useToast';
import { getAdminCustomers, getAdminCustomerDetails } from '@/api/admin';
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
  Package
} from 'lucide-react';

export function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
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
      const response = await getAdminCustomers(currentPage, ITEMS_PER_PAGE, searchTerm);
      
      if (response.success) {
        setCustomers(response.data.customers);
        setTotalCustomers(response.data.totalCustomers);
        setTotalPages(response.data.totalPages);
      }
    } catch (error: any) {
      console.error('Error fetching customers:', error);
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
      const response = await getAdminCustomerDetails(customerId);
      
      if (response.success) {
        setCustomerDetails(response.data);
      }
    } catch (error: any) {
      console.error('Error fetching customer details:', error);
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
    setSelectedCustomer(customer);
    fetchCustomerDetails(customer._id);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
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
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {customers.filter(c => new Date(c.lastLogin || c.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {customers.reduce((sum, customer) => sum + (customer.orderCount || 0), 0)}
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
              {formatCurrency(customers.reduce((sum, customer) => sum + (customer.totalSpent || 0), 0))}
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
                              {customer.firstName?.[0]}{customer.lastName?.[0]}
                            </span>
                          </div>
                          <div>
                            <div className="font-medium">
                              {customer.firstName} {customer.lastName}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {customer.businessType}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Building className="h-4 w-4 text-muted-foreground" />
                          <span>{customer.companyName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span>{customer.email}</span>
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
                        {formatDate(customer.createdAt)}
                      </TableCell>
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
                                Detailed information about {selectedCustomer?.firstName} {selectedCustomer?.lastName}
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
                                      <h3 className="font-semibold mb-2">Personal Information</h3>
                                      <div className="space-y-2 text-sm">
                                        <p><strong>Name:</strong> {customerDetails.customer.firstName} {customerDetails.customer.lastName}</p>
                                        <p><strong>Email:</strong> {customerDetails.customer.email}</p>
                                        <p><strong>Phone:</strong> {customerDetails.customer.phone || 'N/A'}</p>
                                        <p><strong>Joined:</strong> {formatDate(customerDetails.customer.createdAt)}</p>
                                      </div>
                                    </div>
                                    <div>
                                      <h3 className="font-semibold mb-2">Business Information</h3>
                                      <div className="space-y-2 text-sm">
                                        <p><strong>Company:</strong> {customerDetails.customer.companyName}</p>
                                        <p><strong>Business Type:</strong> {customerDetails.customer.businessType}</p>
                                        <p><strong>Address:</strong> {customerDetails.customer.address || 'N/A'}</p>
                                      </div>
                                    </div>
                                  </div>

                                  <Separator />

                                  {/* Stats */}
                                  <div className="grid grid-cols-4 gap-4">
                                    <div className="text-center">
                                      <div className="text-2xl font-bold">{customerDetails.stats.totalOrders}</div>
                                      <div className="text-sm text-muted-foreground">Total Orders</div>
                                    </div>
                                    <div className="text-center">
                                      <div className="text-2xl font-bold">{formatCurrency(customerDetails.stats.totalSpent)}</div>
                                      <div className="text-sm text-muted-foreground">Total Spent</div>
                                    </div>
                                    <div className="text-center">
                                      <div className="text-2xl font-bold">{customerDetails.stats.totalQuotes}</div>
                                      <div className="text-sm text-muted-foreground">Quotes</div>
                                    </div>
                                    <div className="text-center">
                                      <div className="text-2xl font-bold">{customerDetails.stats.totalReviews}</div>
                                      <div className="text-sm text-muted-foreground">Reviews</div>
                                    </div>
                                  </div>

                                  <Separator />

                                  {/* Recent Orders */}
                                  <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                                      <ShoppingCart className="h-4 w-4" />
                                      Recent Orders
                                    </h3>
                                    {customerDetails.recentOrders.length > 0 ? (
                                      <div className="space-y-2">
                                        {customerDetails.recentOrders.map((order: any) => (
                                          <div key={order._id} className="flex items-center justify-between p-2 border rounded">
                                            <div className="flex items-center gap-2">
                                              <Package className="h-4 w-4" />
                                              <span className="text-sm">{order.orderNumber}</span>
                                              <Badge variant="outline">{order.status}</Badge>
                                            </div>
                                            <div className="text-sm">
                                              {formatCurrency(order.totalAmount)} • {formatDate(order.createdAt)}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-sm text-muted-foreground">No recent orders</p>
                                    )}
                                  </div>

                                  {/* Recent Messages */}
                                  <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                                      <MessageSquare className="h-4 w-4" />
                                      Recent Messages
                                    </h3>
                                    {customerDetails.recentMessages.length > 0 ? (
                                      <div className="space-y-2">
                                        {customerDetails.recentMessages.map((message: any) => (
                                          <div key={message._id} className="p-2 border rounded">
                                            <div className="text-sm">{message.content}</div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                              {formatDate(message.createdAt)}
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <p className="text-sm text-muted-foreground">No recent messages</p>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center py-8">
                                  <p className="text-muted-foreground">No details available</p>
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
                    Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, totalCustomers)} of {totalCustomers} customers
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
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
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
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