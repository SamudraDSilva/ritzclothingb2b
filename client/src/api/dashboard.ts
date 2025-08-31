import api from './api';

// Description: Get dashboard statistics
// Endpoint: GET /api/dashboard/stats
// Request: {}
// Response: { success: boolean, data: { stats: { totalOrders: number, totalSpent: number, pendingQuotes: number, activeProducts: number, monthlyGrowth: number, yearlyGrowth: number } } }
export const getDashboardStats = async () => {
  console.log('getDashboardStats: Starting API call');
  try {
    const response = await api.get('/api/dashboard/stats');
    console.log('getDashboardStats: Success response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('getDashboardStats: Error occurred:', error);
    console.error('getDashboardStats: Error message:', error.message);
    console.error('getDashboardStats: Error response:', error.response?.data);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get featured products for dashboard
// Endpoint: GET /api/dashboard/featured-products
// Request: {}
// Response: { success: boolean, data: { products: Array<Product> } }
export const getFeaturedProducts = async () => {
  console.log('getFeaturedProducts: Starting API call');
  try {
    const response = await api.get('/api/dashboard/featured-products');
    console.log('getFeaturedProducts: Success response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('getFeaturedProducts: Error occurred:', error);
    console.error('getFeaturedProducts: Error message:', error.message);
    console.error('getFeaturedProducts: Error response:', error.response?.data);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get recent orders for dashboard
// Endpoint: GET /api/dashboard/recent-orders
// Request: {}
// Response: { success: boolean, data: { orders: Array<Order> } }
export const getRecentOrders = async () => {
  console.log('getRecentOrders: Starting API call');
  try {
    const response = await api.get('/api/dashboard/recent-orders');
    console.log('getRecentOrders: Success response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('getRecentOrders: Error occurred:', error);
    console.error('getRecentOrders: Error message:', error.message);
    console.error('getRecentOrders: Error response:', error.response?.data);
    throw new Error(error?.response?.data?.message || error.message);
  }
};