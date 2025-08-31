import api from './api';

// Description: Create a new order
// Endpoint: POST /api/orders
// Request: { productId: string, quantity: number, unitPrice: number, customization: object }
// Response: { success: boolean, order: object }
export const createOrder = async (orderData: {
  productId: string;
  quantity: number;
  unitPrice: number;
  customization?: {
    color?: string;
    size?: string;
    logo?: boolean;
    position?: string;
  };
}) => {
  try {
    const response = await api.post('/api/orders', orderData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get user orders with optional status filter
// Endpoint: GET /api/orders
// Request: { status?: string }
// Response: { success: boolean, orders: Array<object> }
export const getOrders = async (status?: string) => {
  console.log('=== GET ORDERS API START ===');
  console.log('getOrders called with status:', status);
  console.log('status type:', typeof status);
  console.log('status value:', status);
  
  try {
    let params: any = {};
    
    // Fix the status parameter handling
    if (status && status !== '' && status !== 'all') {
      // If status is an object with a status property, extract it
      if (typeof status === 'object' && status.status !== undefined) {
        console.log('Status is object, extracting status property:', status.status);
        if (status.status && status.status !== '' && status.status !== 'all') {
          params.status = status.status;
        }
      } else if (typeof status === 'string') {
        console.log('Status is string:', status);
        params.status = status;
      }
    }
    
    console.log('Final params object:', params);
    console.log('About to make API call with params:', params);
    
    const response = await api.get('/api/orders', { params });
    console.log('API response received:', response.data);
    console.log('Orders in response:', response.data.orders?.length || 0);
    console.log('Response structure:', {
      success: response.data.success,
      hasOrders: !!response.data.orders,
      ordersLength: response.data.orders?.length,
      firstOrderId: response.data.orders?.[0]?._id
    });
    
    return response.data;
  } catch (error: any) {
    console.error('Error in getOrders:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get a specific order by ID
// Endpoint: GET /api/orders/:id
// Request: {}
// Response: { success: boolean, order: object }
export const getOrderById = async (orderId: string) => {
  try {
    const response = await api.get(`/api/orders/${orderId}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Update order status
// Endpoint: PUT /api/orders/:id/status
// Request: { status: string, description?: string }
// Response: { success: boolean, order: object }
export const updateOrderStatus = async (orderId: string, status: string, description?: string) => {
  try {
    const response = await api.put(`/api/orders/${orderId}/status`, { status, description });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get recent orders for dashboard
// Endpoint: GET /api/orders?limit=5
// Request: {}
// Response: { success: boolean, orders: Array<object> }
export const getRecentOrdersForDashboard = async () => {
  try {
    const response = await api.get('/api/orders', { params: { limit: 5 } });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get user's orders
// Endpoint: GET /api/orders/user
// Request: { page?: number, limit?: number, status?: string }
// Response: { success: boolean, data: { orders: Array<OrderObject>, totalOrders: number, currentPage: number, totalPages: number } }
export const getUserOrders = async (page = 1, limit = 50, status = '') => {
  console.log('=== API getUserOrders START ===');
  console.log('API: getUserOrders called with page:', page, 'limit:', limit, 'status:', status);

  try {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    if (status) params.append('status', status);

    console.log('API: getUserOrders - About to make API call to /api/orders/user');
    console.log('API: getUserOrders - Request URL:', `/api/orders/user?${params.toString()}`);
    
    const response = await api.get(`/api/orders/user?${params.toString()}`);
    
    console.log('API: getUserOrders - API call successful');
    console.log('API: getUserOrders - Raw response:', response);
    console.log('API: getUserOrders - Response data:', response.data);
    console.log('API: getUserOrders - Orders array:', response.data?.data?.orders);
    console.log('API: getUserOrders - Orders count:', response.data?.data?.orders?.length || 0);

    // Log each order from the API response
    if (response.data?.data?.orders) {
      response.data.data.orders.forEach((order, index) => {
        console.log(`API: getUserOrders - Order ${index}:`, {
          id: order._id,
          orderNumber: order.orderNumber,
          status: order.status,
          userId: order.userId,
          itemsCount: order.items?.length || 0,
          items: order.items,
          createdAt: order.createdAt
        });
      });
    } else {
      console.log('API: getUserOrders - No orders in response or unexpected response structure');
    }

    console.log('=== API getUserOrders END (SUCCESS) ===');
    return response.data;
  } catch (error: any) {
    console.error('=== API getUserOrders ERROR ===');
    console.error('API: getUserOrders error:', error);
    console.error('API: getUserOrders error message:', error.message);
    console.error('API: getUserOrders error response:', error.response?.data);

    // If the API call fails, fall back to mock data but with a warning
    console.warn('API call failed, falling back to empty data - reviews will not work properly');

    const fallbackResponse = {
      success: true,
      data: {
        orders: [],
        totalOrders: 0,
        currentPage: 1,
        totalPages: 1
      }
    };

    console.log('API: getUserOrders - Returning fallback response:', fallbackResponse);
    console.log('=== API getUserOrders END (FALLBACK) ===');

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(fallbackResponse);
      }, 500);
    });
  }
};