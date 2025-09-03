import api from "./api";

// Description: Get admin dashboard statistics
// Endpoint: GET /api/admin/dashboard/stats
// Request: {}
// Response: { success: boolean, data: { stats: { totalCustomers: number, totalOrders: number, totalProducts: number, activeProducts: number, totalRevenue: number, newCustomersThisMonth: number, newOrdersThisMonth: number, revenueGrowth: number } } }
export const getAdminDashboardStats = async () => {
  console.log("getAdminDashboardStats: Starting API call");
  try {
    const response = await api.get("/api/admin/dashboard/stats");
    console.log("getAdminDashboardStats: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("getAdminDashboardStats: Error occurred:", error);
    console.error("getAdminDashboardStats: Error message:", error.message);
    console.error(
      "getAdminDashboardStats: Error response:",
      error.response?.data
    );
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get pending items for admin attention
// Endpoint: GET /api/admin/pending-items
// Request: {}
// Response: { success: boolean, data: { pendingQuotes: Array, processingOrders: Array, unreadMessages: Array } }
export const getPendingItems = async () => {
  console.log("getPendingItems: Starting API call");
  try {
    const response = await api.get("/api/admin/pending-items");
    console.log("getPendingItems: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("getPendingItems: Error occurred:", error);
    console.error("getPendingItems: Error message:", error.message);
    console.error("getPendingItems: Error response:", error.response?.data);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get customer list for admin
// Endpoint: GET /api/admin/customers
// Request: { page?: number, limit?: number, search?: string }
// Response: { success: boolean, data: { customers: Array, totalCustomers: number, currentPage: number, totalPages: number } }
export const getAdminCustomers = async (page = 1, limit = 20, search = "") => {
  console.log("getAdminCustomers: Starting API call with params:", {
    page,
    limit,
    search,
  });
  try {
    const response = await api.get("/api/admin/customers", {
      params: { page, limit, search },
    });
    console.log("getAdminCustomers: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("getAdminCustomers: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get customer details for admin
// Endpoint: GET /api/admin/customers/:customerId
// Request: {}
// Response: { success: boolean, data: { customer: Object, stats: Object, recentOrders: Array, recentQuotes: Array, recentReviews: Array, recentMessages: Array } }
export const getAdminCustomerDetails = async (customerId: string) => {
  console.log(
    "getAdminCustomerDetails: Starting API call for customer:",
    customerId
  );
  try {
    const response = await api.get(`/api/admin/customers/${customerId}`);
    console.log("getAdminCustomerDetails: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("getAdminCustomerDetails: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get admin quotes list
// Endpoint: GET /api/admin/quotes
// Request: { status?: string, page?: number, limit?: number }
// Response: { success: boolean, data: { quotes: Array, totalQuotes: number, currentPage: number, totalPages: number } }
export const getAdminQuotes = async (status = "", page = 1, limit = 50) => {
  console.log("getAdminQuotes: Starting API call with params:", {
    status,
    page,
    limit,
  });
  try {
    const response = await api.get("/api/admin/quotes", {
      params: { status, page, limit },
    });
    console.log("getAdminQuotes: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("getAdminQuotes: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get quote details for admin
// Endpoint: GET /api/admin/quotes/:quoteId
// Request: {}
// Response: { success: boolean, data: { quote: Object } }
export const getAdminQuoteDetails = async (quoteId: string) => {
  console.log("getAdminQuoteDetails: Starting API call for quote:", quoteId);
  try {
    const response = await api.get(`/api/admin/quotes/${quoteId}`);
    console.log("getAdminQuoteDetails: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("getAdminQuoteDetails: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Update quote status (admin)
// Endpoint: PATCH /api/admin/quotes/:quoteId/status
// Request: { status: string, notes?: string }
// Response: { success: boolean, message: string, data: { quote: Object } }
export const updateAdminQuoteStatus = async (
  quoteId: string,
  status: string,
  notes = ""
) => {
  console.log(
    "updateAdminQuoteStatus: Starting API call for quote:",
    quoteId,
    "status:",
    status
  );
  try {
    const response = await api.patch(`/api/admin/quotes/${quoteId}/status`, {
      status,
      notes,
    });
    console.log("updateAdminQuoteStatus: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("updateAdminQuoteStatus: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get admin orders list
// Endpoint: GET /api/admin/orders
// Request: { page?: number, limit?: number, status?: string, dateFrom?: string, dateTo?: string, customerId?: string, productId?: string }
// Response: { success: boolean, data: { orders: Array, totalOrders: number, currentPage: number, totalPages: number } }
export const getAdminOrders = async (filters: any = {}) => {
  console.log("getAdminOrders: Starting API call with filters:", filters);

  // Ensure filters is always a proper object
  const safeFilters = filters && typeof filters === "object" ? filters : {};

  console.log("getAdminOrders: Safe filters:", safeFilters);

  try {
    const response = await api.get("/api/admin/orders", {
      params: safeFilters,
    });
    console.log("getAdminOrders: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("getAdminOrders: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Update order status (admin)
// Endpoint: PATCH /api/admin/orders/:orderId/status
// Request: { status: string, notes?: string }
// Response: { success: boolean, message: string, data: { order: Object } }
export const updateAdminOrderStatus = async (
  orderId: string,
  status: string,
  notes = ""
) => {
  console.log(
    "updateAdminOrderStatus: Starting API call for order:",
    orderId,
    "status:",
    status
  );
  try {
    const response = await api.patch(`/api/admin/orders/${orderId}/status`, {
      status,
      notes,
    });
    console.log("updateAdminOrderStatus: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("updateAdminOrderStatus: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get support conversations for admin
// Endpoint: GET /api/admin/support/conversations
// Request: { page?: number, limit?: number }
// Response: { success: boolean, data: { conversations: Array, totalCount: number, currentPage: number, totalPages: number } }
export const getAdminSupportConversations = async (page = 1, limit = 20) => {
  console.log("getAdminSupportConversations: Starting API call with params:", {
    page,
    limit,
  });
  try {
    const response = await api.get("/api/admin/support/conversations", {
      params: { page, limit },
    });
    console.log(
      "getAdminSupportConversations: Success response:",
      response.data
    );
    return response.data;
  } catch (error: any) {
    console.error("getAdminSupportConversations: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get conversation messages for admin
// Endpoint: GET /api/admin/support/conversations/:conversationId/messages
// Request: { page?: number, limit?: number }
// Response: { success: boolean, data: { messages: Array } }
export const getAdminConversationMessages = async (
  conversationId: string,
  page = 1,
  limit = 50
) => {
  console.log(
    "getAdminConversationMessages: Starting API call for conversation:",
    conversationId
  );
  try {
    const response = await api.get(
      `/api/admin/support/conversations/${conversationId}/messages`,
      {
        params: { page, limit },
      }
    );
    console.log(
      "getAdminConversationMessages: Success response:",
      response.data
    );
    return response.data;
  } catch (error: any) {
    console.error("getAdminConversationMessages: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Send admin reply to customer
// Endpoint: POST /api/admin/support/reply
// Request: { conversationId: string, content: string, customerId: string }
// Response: { success: boolean, message: string, data: { message: Object } }
export const sendAdminSupportReply = async (
  conversationId: string,
  content: string,
  customerId: string
) => {
  console.log(
    "sendAdminSupportReply: Starting API call for conversation:",
    conversationId
  );
  try {
    const response = await api.post("/api/admin/support/reply", {
      conversationId,
      content,
      customerId,
    });
    console.log("sendAdminSupportReply: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("sendAdminSupportReply: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get admin reviews list with filtering
// Endpoint: GET /api/admin/reviews
// Request: { page?: number, limit?: number, status?: string, rating?: string, search?: string, dateFrom?: string, dateTo?: string }
// Response: { success: boolean, data: { reviews: Array, totalReviews: number, currentPage: number, totalPages: number } }
export const getAdminReviews = async (filters: any = {}) => {
  console.log("getAdminReviews: Starting API call with filters:", filters);
  try {
    const response = await api.get("/api/admin/reviews", {
      params: filters,
    });
    console.log("getAdminReviews: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("getAdminReviews: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get admin review statistics
// Endpoint: GET /api/admin/reviews/stats
// Request: {}
// Response: { success: boolean, data: { stats: { totalReviews: number, averageRating: number, pinnedReviews: number, pendingResponse: number, newReviewsThisMonth: number } } }
export const getAdminReviewStats = async () => {
  console.log("getAdminReviewStats: Starting API call");
  try {
    const response = await api.get("/api/admin/reviews/stats");
    console.log("getAdminReviewStats: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("getAdminReviewStats: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Bulk update reviews (admin)
// Endpoint: PATCH /api/admin/reviews/bulk
// Request: { reviewIds: string[], action: string }
// Response: { success: boolean, message: string, data: { updatedCount: number } }
export const bulkUpdateReviews = async (
  reviewIds: string[],
  action: string
) => {
  console.log(
    "bulkUpdateReviews: Starting API call with action:",
    action,
    "for reviews:",
    reviewIds
  );
  try {
    const response = await api.patch("/api/admin/reviews/bulk", {
      reviewIds,
      action,
    });
    console.log("bulkUpdateReviews: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("bulkUpdateReviews: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Generate sales report
// Endpoint: POST /api/admin/reports/sales
// Request: { startDate: string, endDate: string, groupBy?: string }
// Response: { success: boolean, data: { report: Object } }
export const generateSalesReport = async (
  startDate: string,
  endDate: string,
  groupBy = "day"
) => {
  console.log("generateSalesReport: Starting API call with params:", {
    startDate,
    endDate,
    groupBy,
  });
  try {
    const response = await api.post("/api/admin/reports/sales", {
      startDate,
      endDate,
      groupBy,
    });
    console.log("generateSalesReport: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("generateSalesReport: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Generate customer report
// Endpoint: POST /api/admin/reports/customers
// Request: { startDate: string, endDate: string }
// Response: { success: boolean, data: { report: Object } }
export const generateCustomerReport = async (
  startDate: string,
  endDate: string
) => {
  console.log("generateCustomerReport: Starting API call with params:", {
    startDate,
    endDate,
  });
  try {
    const response = await api.post("/api/admin/reports/customers", {
      startDate,
      endDate,
    });
    console.log("generateCustomerReport: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("generateCustomerReport: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Generate product report
// Endpoint: POST /api/admin/reports/products
// Request: { startDate: string, endDate: string }
// Response: { success: boolean, data: { report: Object } }
export const generateProductReport = async (
  startDate: string,
  endDate: string
) => {
  console.log("generateProductReport: Starting API call with params:", {
    startDate,
    endDate,
  });
  try {
    const response = await api.post("/api/admin/reports/products", {
      startDate,
      endDate,
    });
    console.log("generateProductReport: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("generateProductReport: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Export report as CSV
// Endpoint: POST /api/admin/reports/export
// Request: { reportType: string, startDate: string, endDate: string, format?: string }
// Response: CSV file or { success: boolean, data: { report: Object } }
export const exportReport = async (
  reportType: string,
  startDate: string,
  endDate: string,
  format = "csv"
) => {
  console.log("exportReport: Starting API call with params:", {
    reportType,
    startDate,
    endDate,
    format,
  });
  try {
    const response = await api.post(
      "/api/admin/reports/export",
      {
        reportType,
        startDate,
        endDate,
        format,
      },
      {
        responseType: format === "csv" ? "blob" : "json",
      }
    );
    console.log("exportReport: Success response received");
    return response.data;
  } catch (error: any) {
    console.error("exportReport: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Add new API function to get reviews grouped by products
// Description: Get reviews grouped by products for admin
// Endpoint: GET /api/admin/reviews/by-products
// Request: { page?: number, limit?: number, status?: string, rating?: string, search?: string, dateFrom?: string, dateTo?: string }
// Response: { success: boolean, data: { productReviews: Array, totalProducts: number, currentPage: number, totalPages: number } }
export const getAdminReviewsByProducts = async (filters: any = {}) => {
  console.log(
    "getAdminReviewsByProducts: Starting API call with filters:",
    filters
  );
  try {
    const response = await api.get("/api/admin/reviews/by-products", {
      params: filters,
    });
    console.log("getAdminReviewsByProducts: Success response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("getAdminReviewsByProducts: Error occurred:", error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};
