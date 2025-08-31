import api from './api';

// Description: Get user's wishlist
// Endpoint: GET /api/wishlist
// Request: {}
// Response: { success: boolean, data: { items: Array<WishlistItem> } }
export const getWishlist = () => {
    // Mocking the response
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                data: {
                    items: []
                }
            });
        }, 500);
    });
    // Uncomment the below lines to make an actual API call
    // try {
    //   return await api.get('/api/wishlist');
    // } catch (error) {
    //   throw new Error(error?.response?.data?.message || error.message);
    // }
};

// Description: Add item to wishlist
// Endpoint: POST /api/wishlist/add
// Request: { productId: string }
// Response: { success: boolean, message: string }
export const addToWishlist = (productId: string) => {
    // Mocking the response
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                message: 'Item added to wishlist successfully'
            });
        }, 500);
    });
    // Uncomment the below lines to make an actual API call
    // try {
    //   return await api.post('/api/wishlist/add', { productId });
    // } catch (error) {
    //   throw new Error(error?.response?.data?.message || error.message);
    // }
};

// Description: Remove item from wishlist
// Endpoint: DELETE /api/wishlist/remove/:productId
// Request: {}
// Response: { success: boolean, message: string }
export const removeFromWishlist = (productId: string) => {
    // Mocking the response
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                message: 'Item removed from wishlist successfully'
            });
        }, 500);
    });
    // Uncomment the below lines to make an actual API call
    // try {
    //   return await api.delete(`/api/wishlist/remove/${productId}`);
    // } catch (error) {
    //   throw new Error(error?.response?.data?.message || error.message);
    // }
};

// Description: Request quotes for multiple wishlist items
// Endpoint: POST /api/wishlist/request-quotes
// Request: { productIds: Array<string> }
// Response: { success: boolean, message: string, data: { quotesRequested: number } }
export const requestQuoteForWishlistItems = (productIds: string[]) => {
    // Mocking the response
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                success: true,
                message: `Quote requests sent for ${productIds.length} items`,
                data: {
                    quotesRequested: productIds.length
                }
            });
        }, 500);
    });
    // Uncomment the below lines to make an actual API call
    // try {
    //   return await api.post('/api/wishlist/request-quotes', { productIds });
    // } catch (error) {
    //   throw new Error(error?.response?.data?.message || error.message);
    // }
};