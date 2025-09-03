import api from "./api";

// Description: Get user's cart
// Endpoint: GET /api/cart
// Request: {}
// Response: { success: boolean, data: { items: Array<CartItem> } }
export const getCart = async () => {
  console.log("API: getCart called");
  try {
    const response = await api.get("/api/cart");
    console.log("API: getCart raw response:", response);
    console.log("API: getCart response.data:", response.data);
    console.log(
      "API: getCart response structure:",
      JSON.stringify(response.data, null, 2)
    );
    return response.data;
  } catch (error: any) {
    console.error("API: getCart error:", error);
    console.error("API: getCart error response:", error?.response);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Add item to cart
// Endpoint: POST /api/cart
// Request: { productId: string, quantity?: number, customization?: object, unitPrice?: number }
// Response: { success: boolean, message: string, data: { item: CartItem } }
export const addToCart = async (data: {
  productId: string;
  quantity?: number;
  customization?: any;
  unitPrice?: number;
}) => {
  console.log("API: addToCart called with data:", data);
  try {
    const response = await api.post("/api/cart", data);
    console.log("API: addToCart raw response:", response);
    console.log("API: addToCart response.data:", response.data);
    console.log(
      "API: addToCart response structure:",
      JSON.stringify(response.data, null, 2)
    );
    return response.data;
  } catch (error: any) {
    console.error("API: addToCart error:", error);
    console.error("API: addToCart error response:", error?.response);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Update cart item
// Endpoint: PUT /api/cart/:itemId
// Request: { quantity?: number, customization?: object, discount?: object }
// Response: { success: boolean, message: string, data: { item: CartItem } }
export const updateCartItem = async (
  itemId: string,
  updates: { quantity?: number; customization?: any; discount?: any }
) => {
  try {
    return await api.put(`/api/cart/${itemId}`, updates);
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Remove item from cart
// Endpoint: DELETE /api/cart/:itemId
// Request: {}
// Response: { success: boolean, message: string }
export const removeFromCart = async (itemId: string) => {
  try {
    return await api.delete(`/api/cart/${itemId}`);
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Clear entire cart
// Endpoint: DELETE /api/cart
// Request: {}
// Response: { success: boolean, message: string }
export const clearCart = async () => {
  try {
    return await api.delete("/api/cart");
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get cart summary with totals
// Endpoint: GET /api/cart/summary
// Request: {}
// Response: { success: boolean, data: { summary: { itemCount: number, subtotal: number, discount: number, shipping: number, total: number } } }
export const getCartSummary = async () => {
  try {
    return await api.get("/api/cart/summary");
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};
