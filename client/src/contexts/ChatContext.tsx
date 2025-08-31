import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import socketService from '@/lib/socket';
import { getUserConversations, getConversationMessages } from '@/api/messages';

interface Message {
  _id: string;
  senderId: any;
  receiverId: any;
  content: string;
  messageType: string;
  conversationId: string;
  isRead: boolean;
  createdAt: string;
}

interface Conversation {
  _id: string;
  lastMessage: Message;
  unreadCount: number;
  sender: any[];
  receiver: any[];
}

interface ChatContextType {
  conversations: Conversation[];
  activeConversation: string | null;
  messages: Message[];
  unreadCount: number;
  isConnected: boolean;
  loading: boolean;
  setActiveConversation: (conversationId: string | null) => void;
  loadConversations: () => Promise<void>;
  loadMessages: (conversationId: string) => Promise<void>;
  sendMessage: (messageData: any) => void;
  markAsRead: (conversationId: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);

  console.log('ChatProvider: Rendering with state:', {
    userId: user?._id,
    isAuthenticated,
    conversationsLength: conversations.length,
    activeConversation,
    messagesLength: messages.length,
    unreadCount,
    isConnected,
    loading
  });

  useEffect(() => {
    console.log('ChatProvider: useEffect triggered with:', {
      isAuthenticated,
      userId: user?._id,
      hasToken: !!localStorage.getItem('accessToken')
    });

    if (isAuthenticated && user) {
      console.log('ChatProvider: Attempting to connect to socket...');
      const token = localStorage.getItem('accessToken');
      console.log('ChatProvider: Token exists:', !!token);
      
      if (token) {
        console.log('ChatProvider: Calling socketService.connect...');
        try {
          const socket = socketService.connect(token);
          console.log('ChatProvider: Socket service connect returned:', !!socket);

          socket.on('connect', () => {
            console.log('ChatProvider: Socket connected successfully');
            setIsConnected(true);
            loadConversations();
          });

          socket.on('disconnect', () => {
            console.log('ChatProvider: Socket disconnected');
            setIsConnected(false);
          });

          socket.on('connect_error', (error) => {
            console.error('ChatProvider: Socket connection error:', error);
            setIsConnected(false);
          });

          // Listen for new messages
          socketService.onNewMessage((message: Message) => {
            console.log('ChatProvider: New message received:', message);
            setMessages(prev => [...prev, message]);

            // Update conversations
            loadConversations();
          });

          // Listen for message notifications
          socketService.onMessageNotification((notification: any) => {
            console.log('ChatProvider: Message notification:', notification);
            setUnreadCount(prev => prev + 1);
          });

          // Listen for messages marked as read
          socketService.onMessagesRead((data: any) => {
            console.log('ChatProvider: Messages marked as read:', data);
            setMessages(prev =>
              prev.map(msg =>
                msg.conversationId === data.conversationId ? { ...msg, isRead: true } : msg
              )
            );
          });

          return () => {
            console.log('ChatProvider: Cleaning up socket connection');
            socketService.disconnect();
            setIsConnected(false);
          };
        } catch (error) {
          console.error('ChatProvider: Error during socket connection setup:', error);
          setIsConnected(false);
        }
      } else {
        console.error('ChatProvider: No access token found in localStorage');
      }
    } else {
      console.log('ChatProvider: User not authenticated or user object missing');
    }
  }, [isAuthenticated, user]);

  const loadConversations = async () => {
    try {
      console.log('ChatProvider: Loading conversations...');
      setLoading(true);
      const response = await getUserConversations();
      console.log('ChatProvider: Conversations API response:', response);
      setConversations(response.data.conversations);

      // Calculate total unread count
      const totalUnread = response.data.conversations.reduce(
        (sum: number, conv: Conversation) => sum + conv.unreadCount,
        0
      );
      setUnreadCount(totalUnread);

      console.log('ChatProvider: Loaded', response.data.conversations.length, 'conversations, unread:', totalUnread);
    } catch (error: any) {
      console.error('ChatProvider: Error loading conversations:', error);
      console.error('ChatProvider: Error details:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      console.log('ChatProvider: Loading messages for conversation:', conversationId);
      setLoading(true);
      const response = await getConversationMessages(conversationId);
      console.log('ChatProvider: Messages API response:', response);
      setMessages(response.data.messages);
      console.log('ChatProvider: Loaded', response.data.messages.length, 'messages');
    } catch (error: any) {
      console.error('ChatProvider: Error loading messages:', error);
      console.error('ChatProvider: Error details:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = (messageData: any) => {
    console.log('ChatProvider: Sending message:', messageData);
    console.log('ChatProvider: Socket connected status:', isConnected);
    if (!isConnected) {
      console.error('ChatProvider: Cannot send message - socket not connected');
      return;
    }
    socketService.sendMessage(messageData);
  };

  const markAsRead = (conversationId: string) => {
    console.log('ChatProvider: Marking messages as read for conversation:', conversationId);
    socketService.markAsRead(conversationId);
  };

  const handleSetActiveConversation = (conversationId: string | null) => {
    console.log('ChatProvider: Setting active conversation:', conversationId);

    if (activeConversation) {
      console.log('ChatProvider: Leaving previous conversation:', activeConversation);
      socketService.leaveConversation(activeConversation);
    }

    setActiveConversation(conversationId);

    if (conversationId) {
      console.log('ChatProvider: Joining new conversation:', conversationId);
      socketService.joinConversation(conversationId);
      loadMessages(conversationId);
    } else {
      setMessages([]);
    }
  };

  return (
    <ChatContext.Provider value={{
      conversations,
      activeConversation,
      messages,
      unreadCount,
      isConnected,
      loading,
      setActiveConversation: handleSetActiveConversation,
      loadConversations,
      loadMessages,
      sendMessage,
      markAsRead
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}