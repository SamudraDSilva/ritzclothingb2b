import api from './api';

// Description: Get a list of products with pagination and filtering
// Endpoint: GET /api/products
// Request: { page?: number, limit?: number, category?: string, material?: string, search?: string }
// Response: { success: boolean, data: { products: Array<Product>, pagination: { page: number, limit: number, total: number, pages: number } } }
export const getProducts = async (params = {}) => {
  try {
    const response = await api.get('/api/products', { params });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get a single product by ID
// Endpoint: GET /api/products/:id
// Request: { id: string }
// Response: { success: boolean, data: { product: Product } }
export const getProduct = async (id: string) => {
  try {
    const response = await api.get(`/api/products/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get default colors and sizes for products
// Endpoint: GET /api/products/defaults/options
// Request: {}
// Response: { success: boolean, data: { colors: string[], sizes: string[] } }
export const getDefaultProductOptions = async () => {
  try {
    const response = await api.get('/api/products/defaults/options');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Create a new product
// Endpoint: POST /api/products
// Request: { name: string, description: string, price: number, image: string, category: string, material: string, colors?: string[], sizes?: string[], minOrder: number }
// Response: { success: boolean, message: string, data: { product: Product } }
export const createProduct = async (productData: any) => {
  try {
    const response = await api.post('/api/products', productData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Update an existing product
// Endpoint: PUT /api/products/:id
// Request: { id: string, ...productData }
// Response: { success: boolean, message: string, data: { product: Product } }
export const updateProduct = async (id: string, productData: any) => {
  try {
    const response = await api.put(`/api/products/${id}`, productData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Delete a product
// Endpoint: DELETE /api/products/:id
// Request: { id: string }
// Response: { success: boolean, message: string }
export const deleteProduct = async (id: string) => {
  try {
    const response = await api.delete(`/api/products/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get product categories
// Endpoint: GET /api/products/meta/categories
// Request: {}
// Response: { success: boolean, data: { categories: Array<Category> } }
export const getProductCategories = async () => {
  try {
    const response = await api.get('/api/products/meta/categories');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get product materials
// Endpoint: GET /api/products/meta/materials
// Request: {}
// Response: { success: boolean, data: { materials: Array<Material> } }
export const getProductMaterials = async () => {
  try {
    const response = await api.get('/api/products/meta/materials');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};