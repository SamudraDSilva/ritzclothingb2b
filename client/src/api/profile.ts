import api from './api';

// Description: Get user profile
// Endpoint: GET /api/profile
// Request: {}
// Response: { success: boolean, profile: { _id: string, firstName: string, lastName: string, email: string, phone: string, position: string, companyName: string, businessType: string, website: string, taxId: string, address: string, city: string, state: string, zipCode: string, accountType: string, verified: boolean, rating: number, createdAt: string } }
export const getUserProfile = async () => {
  try {
    const response = await api.get('/api/profile');
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Update user profile
// Endpoint: PUT /api/profile
// Request: { firstName?: string, lastName?: string, email?: string, phone?: string, position?: string, companyName?: string, businessType?: string, website?: string, taxId?: string, address?: string, city?: string, state?: string, zipCode?: string }
// Response: { success: boolean, message: string, profile: object }
export const updateUserProfile = async (data: any) => {
  try {
    const response = await api.put('/api/profile', data);
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}

// Description: Get company statistics
// Endpoint: GET /api/profile/stats
// Request: {}
// Response: { success: boolean, stats: { totalOrders: number, totalSpent: number, avgRating: number, thisMonth: number, thisYear: number, favoriteCategory: string, favoriteCategoryCount: number } }
export const getCompanyStats = async () => {
  try {
    const response = await api.get('/api/profile/stats');
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error.message);
  }
}