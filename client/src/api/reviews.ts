import api from './api';

// Description: Create a new review
// Endpoint: POST /api/reviews
// Request: { productId: string, orderId?: string, rating: number, title: string, comment: string, images?: string[], qualityRating?: number, deliveryRating?: number, communicationRating?: number }
// Response: { success: boolean, message: string, data: { review: ReviewObject } }
export const createReview = async (reviewData: {
  productId: string;
  orderId?: string;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
  qualityRating?: number;
  deliveryRating?: number;
  communicationRating?: number;
}) => {
  console.log('API: createReview called with data:', reviewData);
  try {
    const response = await api.post('/api/reviews', reviewData);
    console.log('API: createReview response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('API: createReview error:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get product reviews
// Endpoint: GET /api/reviews/product/:productId
// Request: { page?: number, limit?: number, sortBy?: string }
// Response: { success: boolean, data: { reviews: ReviewObject[], totalReviews: number, currentPage: number, totalPages: number } }
export const getProductReviews = async (productId: string, page = 1, limit = 10, sortBy = 'newest') => {
  console.log('API: getProductReviews called with productId:', productId, 'page:', page, 'limit:', limit, 'sortBy:', sortBy);
  try {
    const response = await api.get(`/api/reviews/product/${productId}`, {
      params: { page, limit, sortBy }
    });
    console.log('API: getProductReviews response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('API: getProductReviews error:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get user's reviews
// Endpoint: GET /api/reviews/user
// Request: { page?: number, limit?: number }
// Response: { success: boolean, data: { reviews: ReviewObject[], totalReviews: number, currentPage: number, totalPages: number } }
export const getUserReviews = async (page = 1, limit = 10) => {
  console.log('API: getUserReviews called with page:', page, 'limit:', limit);
  try {
    const response = await api.get('/api/reviews/user', {
      params: { page, limit }
    });
    console.log('API: getUserReviews response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('API: getUserReviews error:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Mark review as helpful
// Endpoint: PATCH /api/reviews/:reviewId/helpful
// Request: {}
// Response: { success: boolean, message: string, data: { review: ReviewObject } }
export const markReviewHelpful = async (reviewId: string) => {
  console.log('API: markReviewHelpful called with reviewId:', reviewId);
  try {
    const response = await api.patch(`/api/reviews/${reviewId}/helpful`);
    console.log('API: markReviewHelpful response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('API: markReviewHelpful error:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Add reply to review
// Endpoint: POST /api/reviews/:reviewId/reply
// Request: { comment: string }
// Response: { success: boolean, message: string, data: { review: ReviewObject } }
export const addReplyToReview = async (reviewId: string, comment: string) => {
  console.log('API: addReplyToReview called with reviewId:', reviewId);
  try {
    const response = await api.post(`/api/reviews/${reviewId}/reply`, { comment });
    console.log('API: addReplyToReview response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('API: addReplyToReview error:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Add admin response to review
// Endpoint: PATCH /api/reviews/:reviewId/admin-response
// Request: { adminResponse: string }
// Response: { success: boolean, message: string, data: { review: Object } }
export const addAdminResponse = async (reviewId: string, adminResponse: string) => {
  console.log('addAdminResponse: Starting API call for review:', reviewId);
  try {
    const response = await api.patch(`/api/reviews/${reviewId}/admin-response`, {
      adminResponse
    });
    console.log('addAdminResponse: Success response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('addAdminResponse: Error occurred:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Pin review (admin only)
// Endpoint: PATCH /api/reviews/:reviewId/pin
// Request: {}
// Response: { success: boolean, message: string, data: { review: Object } }
export const pinReview = async (reviewId: string) => {
  console.log('pinReview: Starting API call for review:', reviewId);
  try {
    const response = await api.patch(`/api/reviews/${reviewId}/pin`);
    console.log('pinReview: Success response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('pinReview: Error occurred:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Unpin review (admin only)
// Endpoint: PATCH /api/reviews/:reviewId/unpin
// Request: {}
// Response: { success: boolean, message: string, data: { review: Object } }
export const unpinReview = async (reviewId: string) => {
  console.log('unpinReview: Starting API call for review:', reviewId);
  try {
    const response = await api.patch(`/api/reviews/${reviewId}/unpin`);
    console.log('unpinReview: Success response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('unpinReview: Error occurred:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Remove review (admin only)
// Endpoint: DELETE /api/reviews/:reviewId
// Request: {}
// Response: { success: boolean, message: string, data: { review: Object } }
export const removeReview = async (reviewId: string) => {
  console.log('removeReview: Starting API call for review:', reviewId);
  try {
    const response = await api.delete(`/api/reviews/${reviewId}`);
    console.log('removeReview: Success response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('removeReview: Error occurred:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};