import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/useToast';
import { generateSalesReport, generateCustomerReport, generateProductReport, exportReport } from '@/api/admin';
import {
  BarChart3,
  TrendingUp,
  Users,
  Package,
  Download,
  Calendar,
  DollarSign
} from 'lucide-react';

export function AdminReports() {
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState<any>(null);
  const [reportType, setReportType] = useState('sales');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    endDate: new Date().toISOString().split('T')[0] // today
  });
  const [groupBy, setGroupBy] = useState('day');
  const { toast } = useToast();

  const generateReport = async () => {
    if (!dateRange.startDate || !dateRange.endDate) {
      toast({
        title: "Error",
        description: "Please select both start and end dates",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      let response;

      switch (reportType) {
        case 'sales':
          response = await generateSalesReport(dateRange.startDate, dateRange.endDate, groupBy);
          break;
        case 'customers':
          response = await generateCustomerReport(dateRange.startDate, dateRange.endDate);
          break;
        case 'products':
          response = await generateProductReport(dateRange.startDate, dateRange.endDate);
          break;
        default:
          throw new Error('Invalid report type');
      }

      if (response.success) {
        setReportData(response.data.report);
        toast({
          title: "Success",
          description: "Report generated successfully"
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format = 'csv') => {
    if (!reportData) {
      toast({
        title: "Error",
        description: "Please generate a report first",
        variant: "destructive"
      });
      return;
    }

    try {
      setLoading(true);
      await exportReport(reportType, dateRange.startDate, dateRange.endDate, format);
      toast({
        title: "Success",
        description: "Report exported successfully"
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">Generate detailed business reports and analytics</p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => handleExport('csv')}
            disabled={!reportData || loading}
            variant="outline"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Report Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Report Configuration</CardTitle>
          <CardDescription>Configure your report parameters</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="reportType">Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">Sales Report</SelectItem>
                  <SelectItem value="customers">Customer Report</SelectItem>
                  <SelectItem value="products">Product Report</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
              />
            </div>

            {reportType === 'sales' && (
              <div>
                <Label htmlFor="groupBy">Group By</Label>
                <Select value={groupBy} onValueChange={setGroupBy}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Daily</SelectItem>
                    <SelectItem value="week">Weekly</SelectItem>
                    <SelectItem value="month">Monthly</SelectItem>
                    <SelectItem value="year">Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="mt-4">
            <Button onClick={generateReport} disabled={loading}>
              {loading ? 'Generating...' : 'Generate Report'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Results */}
      {reportData && (
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
            {reportType === 'sales' && <TabsTrigger value="trends">Trends</TabsTrigger>}
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {reportType === 'sales' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${reportData.totals?.totalRevenue?.toFixed(2) || '0.00'}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                    <Package className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {reportData.totals?.totalOrders || 0}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      ${reportData.totals?.avgOrderValue?.toFixed(2) || '0.00'}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {reportType === 'customers' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {reportData.totalCustomers || 0}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">New Customers</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {reportData.newCustomers || 0}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="details" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Detailed Data</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  {reportType === 'sales' && reportData.salesData && (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Total Sales</TableHead>
                          <TableHead>Order Count</TableHead>
                          <TableHead>Avg Order Value</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reportData.salesData.map((row: any, index: number) => (
                          <TableRow key={index}>
                            <TableCell>{row._id}</TableCell>
                            <TableCell>${row.totalSales?.toFixed(2)}</TableCell>
                            <TableCell>{row.orderCount}</TableCell>
                            <TableCell>${row.avgOrderValue?.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}

                  {reportType === 'customers' && reportData.customerStats && (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Customer</TableHead>
                          <TableHead>Company</TableHead>
                          <TableHead>Total Spent</TableHead>
                          <TableHead>Orders</TableHead>
                          <TableHead>Quotes</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reportData.customerStats.map((customer: any) => (
                          <TableRow key={customer._id}>
                            <TableCell>
                              {customer.firstName} {customer.lastName}
                            </TableCell>
                            <TableCell>{customer.companyName}</TableCell>
                            <TableCell>${customer.totalSpent?.toFixed(2) || '0.00'}</TableCell>
                            <TableCell>{customer.orderCount}</TableCell>
                            <TableCell>{customer.quoteCount}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}

                  {reportType === 'products' && reportData.productStats && (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Total Quantity</TableHead>
                          <TableHead>Total Revenue</TableHead>
                          <TableHead>Order Count</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reportData.productStats.map((product: any) => (
                          <TableRow key={product._id}>
                            <TableCell>{product.product?.name}</TableCell>
                            <TableCell>{product.totalQuantity}</TableCell>
                            <TableCell>${product.totalRevenue?.toFixed(2)}</TableCell>
                            <TableCell>{product.orderCount}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {reportType === 'sales' && (
            <TabsContent value="trends" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Top Products</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Product</TableHead>
                          <TableHead>Revenue</TableHead>
                          <TableHead>Quantity Sold</TableHead>
                          <TableHead>Orders</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reportData.topProducts?.map((product: any) => (
                          <TableRow key={product._id}>
                            <TableCell>{product.product?.name}</TableCell>
                            <TableCell>${product.totalRevenue?.toFixed(2)}</TableCell>
                            <TableCell>{product.totalQuantity}</TableCell>
                            <TableCell>{product.orderCount}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top Customers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Customer</TableHead>
                          <TableHead>Company</TableHead>
                          <TableHead>Total Spent</TableHead>
                          <TableHead>Orders</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reportData.topCustomers?.map((customer: any) => (
                          <TableRow key={customer._id}>
                            <TableCell>
                              {customer.customer?.firstName} {customer.customer?.lastName}
                            </TableCell>
                            <TableCell>{customer.customer?.companyName}</TableCell>
                            <TableCell>${customer.totalSpent?.toFixed(2)}</TableCell>
                            <TableCell>{customer.orderCount}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      )}
    </div>
  );
}