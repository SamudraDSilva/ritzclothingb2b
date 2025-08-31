import api from './api';

// Description: Send a new message
// Endpoint: POST /api/messages
// Request: { receiverId: string, content: string, conversationId: string, messageType?: string, fileUrl?: string, fileName?: string, relatedOrderId?: string, relatedQuoteId?: string }
// Response: { success: boolean, message: string, data: { message: MessageObject } }
export const sendMessage = async (messageData: {
  receiverId: string;
  content: string;
  conversationId: string;
  messageType?: string;
  fileUrl?: string;
  fileName?: string;
  relatedOrderId?: string;
  relatedQuoteId?: string;
}) => {
  try {
    const response = await api.post('/api/messages', messageData);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get conversation messages
// Endpoint: GET /api/messages/conversation/:conversationId
// Request: { page?: number, limit?: number }
// Response: { success: boolean, data: { messages: MessageObject[] } }
export const getConversationMessages = async (conversationId: string, page = 1, limit = 50) => {
  try {
    const response = await api.get(`/api/messages/conversation/${conversationId}`, {
      params: { page, limit }
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get user's conversations
// Endpoint: GET /api/messages/conversations
// Request: {}
// Response: { success: boolean, data: { conversations: ConversationObject[] } }
export const getUserConversations = async () => {
  try {
    const response = await api.get('/api/messages/conversations');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Mark messages as read
// Endpoint: PATCH /api/messages/conversation/:conversationId/read
// Request: {}
// Response: { success: boolean, message: string }
export const markMessagesAsRead = async (conversationId: string) => {
  try {
    const response = await api.patch(`/api/messages/conversation/${conversationId}/read`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Get unread message count
// Endpoint: GET /api/messages/unread-count
// Request: {}
// Response: { success: boolean, data: { count: number } }
export const getUnreadMessageCount = async () => {
  try {
    const response = await api.get('/api/messages/unread-count');
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};

// Description: Clear chat history for a conversation
// Endpoint: DELETE /api/messages/conversation/:conversationId/clear
// Request: {}
// Response: { success: boolean, message: string }
export const clearChatHistory = async (conversationId: string) => {
  try {
    const response = await api.delete(`/api/messages/conversation/${conversationId}/clear`);
    return response.data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error.message);
  }
};