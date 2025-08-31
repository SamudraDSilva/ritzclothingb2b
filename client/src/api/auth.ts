import api from './api';

// Description: User login
// Endpoint: POST /api/auth/login
// Request: { email: string, password: string }
// Response: { success: boolean, user: UserObject, accessToken: string, refreshToken: string }
export const login = async (email: string, password: string) => {
  try {
    const response = await api.post('/api/auth/login', { email, password });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: User registration
// Endpoint: POST /api/auth/register
// Request: { email: string, password: string, firstName: string, lastName: string, companyName: string, businessType: string, address: string }
// Response: { success: boolean, user: UserObject, accessToken: string }
export const register = async (userData: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName: string;
  businessType: string;
  address: string;
  phone?: string;
  position?: string;
  website?: string;
  taxId?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}) => {
  try {
    const response = await api.post('/api/auth/register', userData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: User logout
// Endpoint: POST /api/auth/logout
// Request: {}
// Response: { success: boolean, message: string }
export const logout = async () => {
  try {
    const response = await api.post('/api/auth/logout');
    return response.data;
  } catch (error: any) {
    // Even if logout fails on server, we should clear local storage
    console.error('Logout error:', error);
    return { success: true };
  }
};