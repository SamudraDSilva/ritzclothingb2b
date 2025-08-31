import api from './api';

// Description: Seed the database with initial data
// Endpoint: POST /api/seed
// Request: {}
// Response: { success: boolean, message: string }
export const seedDatabase = async () => {
  console.log('API: seedDatabase called');
  try {
    const response = await api.post('/api/seed');
    console.log('API: seedDatabase response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('API: seedDatabase error:', error);
    throw new Error(error?.response?.data?.message || error.message);
  }
};