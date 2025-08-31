import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/useToast';
import { getAdminDashboardStats, getPendingItems } from '@/api/admin';
import { seedDatabase } from '@/api/seed';
import {
  Users,
  ShoppingCart,
  Package,
  MessageSquare,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Database
} from 'lucide-react';

export function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [pendingItems, setPendingItems] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, pendingResponse] = await Promise.all([
        getAdminDashboardStats(),
        getPendingItems()
      ]);

      if (statsResponse.success) {
        setStats(statsResponse.data.stats);
      }

      if (pendingResponse.success) {
        setPendingItems(pendingResponse.data);
      }
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSeedDatabase = async () => {
    try {
      setSeeding(true);
      console.log('AdminDashboard: Starting database seeding...');
      
      const response = await seedDatabase();
      console.log('AdminDashboard: Seed response:', response);

      if (response.success) {
        const counts = response.data;
        toast({
          title: "Success",
          description: `Database seeded successfully! Created ${counts.users} users, ${counts.categories} categories, ${counts.materials} materials, ${counts.products} products, ${counts.orders} orders, ${counts.reviews} reviews, and ${counts.quotes} quotes.`,
        });

        // Refresh dashboard data after seeding
        await fetchDashboardData();
      } else {
        throw new Error(response.message || 'Seeding failed');
      }
    } catch (error: any) {
      console.error('AdminDashboard: Error seeding database:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to seed database",
        variant: "destructive",
      });
    } finally {
      setSeeding(false);
    }
  };

  const handleQuickAction = (action: string) => {
    console.log('AdminDashboard: Quick action clicked:', action);
    
    switch (action) {
      case 'add-product':
        navigate('/admin/products');
        break;
      case 'view-customers':
        navigate('/admin/customers');
        break;
      case 'support-center':
        navigate('/admin/support');
        break;
      case 'analytics':
        navigate('/admin/reports');
        break;
      default:
        console.log('AdminDashboard: Unknown quick action:', action);
    }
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage your B2B commerce platform</p>
        </div>
        <Button
          onClick={handleSeedDatabase}
          disabled={seeding}
          variant="outline"
          className="flex items-center gap-2"
        >
          <Database className="h-4 w-4" />
          {seeding ? 'Seeding...' : 'Seed Database'}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalCustomers || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{stats?.newCustomersThisMonth || 0} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalOrders || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{stats?.newOrdersThisMonth || 0} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalProducts || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.activeProducts || 0} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats?.totalRevenue?.toLocaleString() || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{stats?.revenueGrowth || 0}% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Items */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Pending Quotes
            </CardTitle>
            <CardDescription>Quotes awaiting your attention</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-2">
              {pendingItems?.pendingQuotes?.length || 0}
            </div>
            {pendingItems?.pendingQuotes?.slice(0, 3).map((quote: any) => (
              <div key={quote._id} className="flex justify-between items-center py-1">
                <span className="text-sm">{quote.quoteNumber}</span>
                <Badge variant="outline">Pending</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Processing Orders
            </CardTitle>
            <CardDescription>Orders currently being processed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-2">
              {pendingItems?.processingOrders?.length || 0}
            </div>
            {pendingItems?.processingOrders?.slice(0, 3).map((order: any) => (
              <div key={order._id} className="flex justify-between items-center py-1">
                <span className="text-sm">{order.orderNumber}</span>
                <Badge variant="secondary">Processing</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Unread Messages
            </CardTitle>
            <CardDescription>Customer messages requiring response</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold mb-2">
              {pendingItems?.unreadMessages?.length || 0}
            </div>
            {pendingItems?.unreadMessages?.slice(0, 3).map((message: any) => (
              <div key={message._id} className="flex justify-between items-center py-1">
                <span className="text-sm truncate">{message.content}</span>
                <Badge variant="destructive">New</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Separator />

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Button
            className="h-20 flex flex-col gap-2"
            variant="outline"
            onClick={() => handleQuickAction('add-product')}
          >
            <Package className="h-6 w-6" />
            <span>Add Product</span>
          </Button>
          <Button
            className="h-20 flex flex-col gap-2"
            variant="outline"
            onClick={() => handleQuickAction('view-customers')}
          >
            <Users className="h-6 w-6" />
            <span>View Customers</span>
          </Button>
          <Button
            className="h-20 flex flex-col gap-2"
            variant="outline"
            onClick={() => handleQuickAction('support-center')}
          >
            <MessageSquare className="h-6 w-6" />
            <span>Support Center</span>
          </Button>
          <Button
            className="h-20 flex flex-col gap-2"
            variant="outline"
            onClick={() => handleQuickAction('analytics')}
          >
            <TrendingUp className="h-6 w-6" />
            <span>Analytics</span>
          </Button>
        </div>
      </div>
    </div>
  );
}