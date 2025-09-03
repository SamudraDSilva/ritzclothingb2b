import api from './api';

// Description: Get products with filters
// Endpoint: GET /api/products
// Request: { search?: string, category?: string, minPrice?: number, maxPrice?: number, materials?: string[], sortBy?: string }
// Response: { success: boolean, data: { products: Array<{ _id: string, name: string, description: string, price: number, image: string, category: string, rating: number, reviews: number, minOrder: number, material: string }> } }
export const getProducts = async (filters: any = {}) => {
  console.log('API: getProducts called with filters:', filters);
  try {
    console.log('API: Making request to /api/products');
    const response = await api.get('/api/products', { params: filters });
    console.log('API: getProducts raw response:', response);
    console.log('API: getProducts response.data:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('API: getProducts error:', error);
    console.error('API: getProducts error response:', error?.response);
    console.error('API: getProducts error response data:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
}

// Description: Create a new product
// Endpoint: POST /api/products
// Request: { name: string, description: string, price: number, image: string, images?: string[], category: string, material: string, minOrder: number, colors?: string[], sizes?: string[], weight?: string, care?: string, leadTime?: string, origin?: string, certification?: string }
// Response: { success: boolean, data: { product: { _id: string, name: string, description: string, price: number, image: string, images: string[], category: string, material: string, rating: number, reviews: number, minOrder: number, colors: string[], sizes: string[], weight: string, care: string, leadTime: string, origin: string, certification: string } } }
export const createProduct = async (productData: any) => {
  try {
    const response = await api.post('/api/products', productData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
}

// Description: Update a product
// Endpoint: PUT /api/products/:id
// Request: { name?: string, description?: string, price?: number, image?: string, images?: string[], category?: string, material?: string, minOrder?: number, colors?: string[], sizes?: string[], weight?: string, care?: string, leadTime?: string, origin?: string, certification?: string }
// Response: { success: boolean, data: { product: { _id: string, name: string, description: string, price: number, image: string, images: string[], category: string, material: string, rating: number, reviews: number, minOrder: number, colors: string[], sizes: string[], weight: string, care: string, leadTime: string, origin: string, certification: string } } }
export const updateProduct = async (id: string, productData: any) => {
  try {
    const response = await api.put(`/api/products/${id}`, productData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
}

// Description: Delete a product
// Endpoint: DELETE /api/products/:id
// Request: {}
// Response: { success: boolean, message: string }
export const deleteProduct = async (id: string) => {
  try {
    const response = await api.delete(`/api/products/${id}`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
}

// Description: Get product categories
// Endpoint: GET /api/products/categories
// Request: {}
// Response: { success: boolean, data: { categories: Array<{ _id: string, name: string, count: number }> } }
export const getCategories = async () => {
  try {
    const response = await api.get('/api/products/categories');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
}

// Description: Get product materials
// Endpoint: GET /api/products/materials
// Request: {}
// Response: { success: boolean, data: { materials: Array<{ _id: string, name: string, description: string, type: string }> } }
export const getMaterials = async () => {
  try {
    const response = await api.get('/api/products/materials');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.error || error.message);
  }
}

// Description: Get product by ID
// Endpoint: GET /api/products/:id
// Request: {}
// Response: { success: boolean, data: { product: { _id: string, name: string, description: string, price: number, image: string, images: string[], category: string, rating: number, reviews: number, minOrder: number, material: string, colors: string[], sizes: string[], weight: string, care: string, leadTime: string, origin: string, certification: string } } }
export const getProductById = async (id: string) => {
  console.log('API: getProductById called with id:', id);
  try {
    console.log('API: Making request to /api/products/' + id);
    const response = await api.get(`/api/products/${id}`);
    console.log('API: getProductById raw response:', response);
    console.log('API: getProductById response.data:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('API: getProductById error:', error);
    console.error('API: getProductById error response:', error?.response);
    console.error('API: getProductById error response data:', error?.response?.data);
    throw new Error(error?.response?.data?.error || error.message);
  }
}