import api from './api';

// Description: Request a quote for a product
// Endpoint: POST /api/quotes
// Request: { productId: string, quantity: number, color?: string, size?: string, logoPosition?: string, logoSize?: number, customRequirements?: string, hasLogo?: boolean }
// Response: { success: boolean, message: string, data: { quoteId: string, quoteNumber: string, totalAmount: number, validUntil: string, createdAt: string } }
export const requestQuote = async (data: {
  productId: string;
  quantity: number;
  color?: string;
  size?: string;
  logoPosition?: string;
  logoSize?: number;
  customRequirements?: string;
  hasLogo?: boolean;
}) => {
  try {
    const response = await api.post('/api/quotes', data);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Get user's quotes
// Endpoint: GET /api/quotes
// Request: { status?: string }
// Response: { success: boolean, data: { quotes: Array<{ _id: string, quoteNumber: string, productName: string, productImage: string, category: string, quantity: number, status: string, totalAmount: number, createdAt: string, expiresAt: string }> } }
export const getQuotes = async (params: { status?: string } = {}) => {
  try {
    const response = await api.get('/api/quotes', { params });
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Get specific quote details
// Endpoint: GET /api/quotes/:id
// Request: { id: string }
// Response: { success: boolean, data: { quote: { _id: string, quoteNumber: string, status: string, quantity: number, color: string, size: string, hasLogo: boolean, logoPosition: string, logoSize: number, customRequirements: string, unitPrice: number, totalAmount: number, validUntil: string, notes: string, createdAt: string, updatedAt: string, product: { _id: string, name: string, description: string, image: string, category: string, material: string, colors: string[], sizes: string[], minOrder: number } } } }
export const getQuoteById = async (id: string) => {
  try {
    const response = await api.get(`/api/quotes/${id}`);
    return response.data.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}