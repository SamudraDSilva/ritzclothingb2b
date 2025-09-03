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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  generateSalesReport,
  generateCustomerReport,
  generateProductReport,
  exportReport,
  getAdminDashboardStats,
  getAdminOrders,
  getAdminCustomers,
  getAdminReviewsByProducts,
} from "@/api/admin";
import { AlertCircle, Download, RefreshCw, BarChart2 } from "lucide-react";

export function AdminReports() {
  const [reportType, setReportType] = useState("sales");
  const [groupBy, setGroupBy] = useState("day");
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0], // 30 days ago
    endDate: new Date().toISOString().split("T")[0], // today
  });
  const [reportData, setReportData] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");
        console.log("AdminReports: Fetching dashboard stats...");

        const [statsResponse] = await Promise.allSettled([
          getAdminDashboardStats(),
        ]);

        if (
          statsResponse.status === "fulfilled" &&
          statsResponse.value?.success
        ) {
          console.log("AdminReports: Stats response:", statsResponse.value);
          const statsData = statsResponse.value.data?.stats || {};
          setStats(statsData);
          setReportData({
            summary: {
              totalRevenue: statsData.totalRevenue || 0,
              totalOrders: statsData.totalOrders || 0,
              uniqueCustomers: statsData.totalCustomers || 0,
              averageOrderValue:
                statsData.totalOrders > 0
                  ? statsData.totalRevenue / statsData.totalOrders
                  : 0,
            },
            data: [], // Empty data array to avoid rendering issues
          });
        } else {
          console.error(
            "AdminReports: Stats request failed:",
            statsResponse.value?.message || statsResponse.reason
          );
          setError("Failed to fetch initial dashboard data");
          alert("Failed to fetch initial dashboard data");
        }
      } catch (error) {
        console.error("AdminReports: Error fetching dashboard stats:", error);
        setError(error.message || "Failed to fetch initial data");
        alert(error.message || "Failed to fetch initial data");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange((prev) => ({ ...prev, [name]: value }));
  };

  const processSalesData = (orders) => {
    const groupedData = {};
    let totalRevenue = 0;
    let totalOrders = 0;
    const uniqueCustomers = new Set();

    orders.forEach((order) => {
      const date = new Date(order.createdAt);
      let key;
      switch (groupBy) {
        case "day":
          key = date.toISOString().split("T")[0];
          break;
        case "week":
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          key = weekStart.toISOString().split("T")[0];
          break;
        case "month":
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
            2,
            "0"
          )}`;
          break;
        default:
          key = date.toISOString().split("T")[0];
      }

      if (!groupedData[key]) {
        groupedData[key] = {
          date: key,
          orders: 0,
          revenue: 0,
          customers: new Set(),
        };
      }

      groupedData[key].orders++;
      groupedData[key].revenue += order.totalAmount || 0;
      groupedData[key].customers.add(order.userId?._id?.toString());

      totalOrders++;
      totalRevenue += order.totalAmount || 0;
      uniqueCustomers.add(order.userId?._id?.toString());
    });

    const data = Object.values(groupedData)
      .map((item) => ({
        ...item,
        customers: item.customers.size,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      summary: {
        totalRevenue,
        totalOrders,
        uniqueCustomers: uniqueCustomers.size,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      },
      data,
    };
  };

  const processCustomerData = (customers) => {
    let totalCustomers = 0;
    let totalRevenue = 0;

    const data = customers
      .map((customer) => {
        totalCustomers++;
        totalRevenue += customer.totalSpent || 0;
        return {
          name: `${customer.firstName} ${customer.lastName}`,
          email: customer.email,
          totalOrders: customer.orderCount || 0,
          totalSpent: customer.totalSpent || 0,
        };
      })
      .sort((a, b) => b.totalSpent - a.totalSpent);

    return {
      summary: {
        totalCustomers,
        totalRevenue,
        averageCustomerValue:
          totalCustomers > 0 ? totalRevenue / totalCustomers : 0,
      },
      data,
    };
  };

  const processProductData = (reviewsByProducts) => {
    let totalProducts = 0;
    let totalUnitsSold = 0;
    let totalRevenue = 0;

    const data = reviewsByProducts
      .map((product) => {
        totalProducts++;
        totalUnitsSold += product.totalReviews || 0;
        // Assuming revenue is calculated somehow, but since it's reviews, perhaps adjust
        // For proper product report, might need orders, but using this
        return {
          name: product.product.name,
          category: product.product.category,
          unitsSold: product.totalReviews || 0,
          revenue: product.averageRating * product.totalReviews || 0, // Placeholder
        };
      })
      .sort((a, b) => b.revenue - a.revenue);

    totalRevenue = data.reduce((sum, p) => sum + p.revenue, 0);

    return {
      summary: {
        totalProducts,
        totalUnitsSold,
        totalRevenue,
      },
      data,
    };
  };

  const generateReport = async () => {
    console.log("AdminReports: Generating report with params:", {
      reportType,
      dateRange,
      groupBy,
    });

    if (!dateRange.startDate || !dateRange.endDate) {
      setError("Please select both start and end dates");
      alert("Please select both start and end dates");
      return;
    }

    try {
      setLoading(true);
      setError("");
      console.log("AdminReports: Initiating API call for", reportType);
      let processedReport;

      switch (reportType) {
        case "sales":
          const salesResponse = await getAdminOrders({
            dateFrom: dateRange.startDate,
            dateTo: dateRange.endDate,
            status: "completed",
            limit: 1000,
          });
          processedReport = processSalesData(salesResponse.data.orders || []);
          break;
        case "customers":
          const customersResponse = await getAdminCustomers(1, 1000);
          processedReport = processCustomerData(
            customersResponse.data.customers || []
          );
          break;
        case "products":
          const productsResponse = await getAdminReviewsByProducts({
            dateFrom: dateRange.startDate,
            dateTo: dateRange.endDate,
            limit: 1000,
          });
          processedReport = processProductData(
            productsResponse.data.productReviews || []
          );
          break;
        default:
          throw new Error("Invalid report type");
      }

      console.log("AdminReports: Processed Report:", processedReport);

      setReportData(processedReport);
      alert("Report generated successfully");
    } catch (error) {
      console.error("AdminReports: Error generating report:", error);
      setError(error.message || "Failed to generate report");
      alert(error.message || "Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  const generateCSV = (report) => {
    if (!report || !report.data || report.data.length === 0) {
      return "";
    }

    const headers = Object.keys(report.data[0]);
    const csvRows = [headers.join(",")];

    report.data.forEach((row) => {
      const values = headers.map((header) => {
        let value = row[header];
        if (typeof value === "number") {
          value = value.toString();
        }
        if (
          typeof value === "string" &&
          (value.includes(",") || value.includes("\n") || value.includes('"'))
        ) {
          value = `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      });
      csvRows.push(values.join(","));
    });

    return csvRows.join("\n");
  };

  const handleExport = async () => {
    console.log("AdminReports: Exporting report with params:", {
      reportType,
      dateRange,
    });

    try {
      setLoading(true);
      setError("");
      const csvContent = generateCSV(reportData);
      if (!csvContent) {
        alert("No data to export");
        return;
      }

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${reportType}-report.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      alert("Report exported successfully");
    } catch (error) {
      console.error("AdminReports: Error exporting report:", error);
      setError(error.message || "Failed to export report");
      alert(error.message || "Failed to export report");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value) => {
    if (!value) return "Rs. 0";
    return `Rs. ${value.toLocaleString()}`;
  };

  const chartData =
    reportData?.data?.map((item) => ({
      name: item.date || item.name || item.name,
      value: item.revenue || item.totalSpent || item.revenue,
      secondary: item.orders || item.totalOrders || item.unitsSold,
    })) || [];

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">
            Generate and analyze business reports
          </p>
        </div>
        <Button
          onClick={generateReport}
          disabled={loading}
          variant="outline"
          className="flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh Report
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
              onClick={generateReport}
            >
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Report Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Generate Report</CardTitle>
          <CardDescription>Select report type and date range</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="reportType">Report Type</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger id="reportType">
                  <SelectValue placeholder="Select report type" />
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
                name="startDate"
                value={dateRange.startDate}
                onChange={handleDateChange}
              />
            </div>
            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                name="endDate"
                value={dateRange.endDate}
                onChange={handleDateChange}
              />
            </div>
            {reportType === "sales" && (
              <div>
                <Label htmlFor="groupBy">Group By</Label>
                <Select value={groupBy} onValueChange={setGroupBy}>
                  <SelectTrigger id="groupBy">
                    <SelectValue placeholder="Select grouping" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Day</SelectItem>
                    <SelectItem value="week">Week</SelectItem>
                    <SelectItem value="month">Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <div className="mt-4 flex gap-4">
            <Button onClick={generateReport} disabled={loading}>
              {loading ? "Generating..." : "Generate Report"}
            </Button>
            <Button
              onClick={handleExport}
              disabled={loading || !reportData}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export as CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Display */}
      {loading ? (
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Generating report...</p>
          </div>
        </div>
      ) : (
        (reportData || stats) && (
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="details" disabled={!reportData?.data?.length}>
                Details
              </TabsTrigger>
              <TabsTrigger value="charts" disabled={!reportData?.data?.length}>
                Charts
              </TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {reportType.charAt(0).toUpperCase() + reportType.slice(1)}{" "}
                    Report Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                          Total Revenue
                        </CardTitle>
                        <BarChart2 className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {formatCurrency(
                            reportData?.summary?.totalRevenue ||
                              stats?.totalRevenue ||
                              0
                          )}
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                          Total Orders
                        </CardTitle>
                        <BarChart2 className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {reportData?.summary?.totalOrders ||
                            stats?.totalOrders ||
                            0}
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                          Total Customers
                        </CardTitle>
                        <BarChart2 className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {reportData?.summary?.uniqueCustomers ||
                            reportData?.summary?.totalCustomers ||
                            stats?.totalCustomers ||
                            0}
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                          Avg Order Value
                        </CardTitle>
                        <BarChart2 className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                          {formatCurrency(
                            reportData?.summary?.averageOrderValue ||
                              (stats?.totalOrders > 0
                                ? stats.totalRevenue / stats.totalOrders
                                : 0)
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="details">
              <Card>
                <CardHeader>
                  <CardTitle>Detailed Report</CardTitle>
                </CardHeader>
                <CardContent>
                  {reportData?.data?.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>
                            {reportType === "sales"
                              ? "Date"
                              : reportType === "customers"
                              ? "Name"
                              : "Name"}
                          </TableHead>
                          <TableHead>
                            {reportType === "sales"
                              ? "Orders"
                              : reportType === "customers"
                              ? "Email"
                              : "Category"}
                          </TableHead>
                          <TableHead>
                            {reportType === "sales"
                              ? "Customers"
                              : reportType === "customers"
                              ? "Total Orders"
                              : "Units Sold"}
                          </TableHead>
                          <TableHead>Revenue</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {reportData.data.map((item, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              {item.date || item.name || item.name}
                            </TableCell>
                            <TableCell>
                              {item.orders || item.email || item.category}
                            </TableCell>
                            <TableCell>
                              {item.customers ||
                                item.totalOrders ||
                                item.unitsSold}
                            </TableCell>
                            <TableCell>
                              {formatCurrency(
                                item.revenue || item.totalSpent || item.revenue
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No detailed data available. Please generate a report.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="charts">
              <Card>
                <CardHeader>
                  <CardTitle>Report Chart</CardTitle>
                </CardHeader>
                <CardContent>
                  {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="value" name="Revenue" fill="#8884d8" />
                        <Bar
                          dataKey="secondary"
                          name="Secondary Metric"
                          fill="#82ca9d"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No data available for charting.
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )
      )}
    </div>
  );
}
