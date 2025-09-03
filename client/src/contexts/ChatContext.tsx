import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";
import { useAuth } from "./AuthContext";
import socketService from "@/lib/socket";
import {
  getUserConversations,
  getConversationMessages,
  sendMessage,
  markMessagesAsRead,
} from "@/api/messages";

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
  sendMessage: (messageData: any) => Promise<void>;
  markAsRead: (conversationId: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<string | null>(
    null
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isConnected, setIsConnected] = useState(true);
  const [loading, setLoading] = useState(false);
  const [socketConnectionAttempted, setSocketConnectionAttempted] =
    useState(false);
  const lastMarkedConversation = useRef<string | null>(null);

  console.log("ChatProvider: Rendering with state:", {
    userId: user?._id,
    isAuthenticated,
    conversationsLength: conversations.length,
    activeConversation,
    messagesLength: messages.length,
    unreadCount,
    isConnected,
    loading,
    socketConnectionAttempted,
  });

  useEffect(() => {
    console.log("ChatProvider: useEffect triggered with:", {
      isAuthenticated,
      userId: user?._id,
      hasToken: !!localStorage.getItem("accessToken"),
    });

    if (isAuthenticated && user && !socketConnectionAttempted) {
      setSocketConnectionAttempted(true);
      console.log("ChatProvider: Attempting to connect to socket...");
      const token = localStorage.getItem("accessToken");

      if (token) {
        try {
          console.log("ChatProvider: Calling socketService.connect...");
          const socket = socketService.connect(token);

          socket.on("connect", () => {
            console.log("ChatProvider: Socket connected successfully");
            setIsConnected(true);
            loadConversations();
          });

          socket.on("disconnect", () => {
            console.log(
              "ChatProvider: Socket disconnected, falling back to HTTP mode"
            );
            setIsConnected(true);
          });

          socket.on("connect_error", (error) => {
            console.error(
              "ChatProvider: Socket connection error, using HTTP fallback:",
              error
            );
            setIsConnected(true);
          });

          socketService.onNewMessage((message: Message) => {
            console.log(
              "ChatProvider: New message received via socket:",
              message
            );
            if (message.conversationId === activeConversation) {
              setMessages((prev) => {
                if (!prev.find((msg) => msg._id === message._id)) {
                  return [...prev, message];
                }
                return prev;
              });
            }
            loadConversations();
          });

          socketService.onMessageNotification((notification: any) => {
            console.log(
              "ChatProvider: Message notification via socket:",
              notification
            );
            setUnreadCount((prev) => prev + 1);
          });

          socketService.onMessagesRead((data: any) => {
            console.log(
              "ChatProvider: Messages marked as read via socket:",
              data
            );
            setMessages((prev) =>
              prev.map((msg) =>
                msg.conversationId === data.conversationId
                  ? { ...msg, isRead: true }
                  : msg
              )
            );
          });

          loadConversations();
        } catch (error) {
          console.error(
            "ChatProvider: Error during socket connection setup, using HTTP fallback:",
            error
          );
          setIsConnected(true);
          loadConversations();
        }
      } else {
        console.error(
          "ChatProvider: No access token found, using HTTP fallback"
        );
        setIsConnected(true);
      }
    } else if (isAuthenticated && user && socketConnectionAttempted) {
      loadConversations();
    }

    return () => {
      if (socketConnectionAttempted) {
        console.log("ChatProvider: Cleaning up socket connection");
        socketService.disconnect();
      }
    };
  }, [isAuthenticated, user]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (!socketService.isConnected() && activeConversation) {
      console.log("ChatProvider: Starting HTTP polling for messages");
      interval = setInterval(() => {
        loadMessages(activeConversation);
      }, 5000);
    }
    return () => {
      if (interval) {
        console.log("ChatProvider: Clearing HTTP polling interval");
        clearInterval(interval);
      }
    };
  }, [activeConversation]);

  const loadConversations = async () => {
    try {
      console.log("ChatProvider: Loading conversations...");
      setLoading(true);
      const response = await getUserConversations();
      console.log("ChatProvider: Conversations API response:", response);
      setConversations(response.data.conversations);

      const totalUnread = response.data.conversations.reduce(
        (sum: number, conv: Conversation) => sum + conv.unreadCount,
        0
      );
      setUnreadCount(totalUnread);

      console.log(
        "ChatProvider: Loaded",
        response.data.conversations.length,
        "conversations, unread:",
        totalUnread
      );
    } catch (error: any) {
      console.error("ChatProvider: Error loading conversations:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversationId: string) => {
    try {
      console.log(
        "ChatProvider: Loading messages for conversation:",
        conversationId
      );
      setLoading(true);
      const response = await getConversationMessages(conversationId);
      console.log("ChatProvider: Messages API response:", response);
      setMessages(response.data.messages);
      console.log(
        "ChatProvider: Loaded",
        response.data.messages.length,
        "messages"
      );
    } catch (error: any) {
      console.error("ChatProvider: Error loading messages:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessageHandler = async (messageData: any) => {
    console.log("ChatProvider: Sending message:", messageData);

    if (socketService.isConnected()) {
      console.log("ChatProvider: Sending via socket");
      try {
        socketService.sendMessage(messageData);
        return;
      } catch (error) {
        console.error(
          "ChatProvider: Socket send failed, falling back to HTTP:",
          error
        );
      }
    }

    console.log("ChatProvider: Sending via HTTP API");
    try {
      const response = await sendMessage(messageData);
      console.log("ChatProvider: Message sent via HTTP:", response);
      const newMessage = response.data.message;
      if (newMessage.conversationId === activeConversation) {
        setMessages((prev) => {
          if (!prev.find((msg) => msg._id === newMessage._id)) {
            return [...prev, newMessage];
          }
          return prev;
        });
      }
      setTimeout(() => {
        loadConversations();
      }, 500);
    } catch (error: any) {
      console.error("ChatProvider: HTTP send failed:", error);
      throw error;
    }
  };

  const markAsRead = async (conversationId: string) => {
    if (conversationId === lastMarkedConversation.current) {
      console.log(
        "ChatProvider: Skipping redundant markAsRead for:",
        conversationId
      );
      return;
    }

    console.log(
      "ChatProvider: Marking messages as read for conversation:",
      conversationId
    );

    try {
      lastMarkedConversation.current = conversationId;
      if (socketService.isConnected()) {
        socketService.markAsRead(conversationId);
      }
      await markMessagesAsRead(conversationId);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.conversationId === conversationId ? { ...msg, isRead: true } : msg
        )
      );
      loadConversations();
    } catch (error) {
      console.error("ChatProvider: Error marking messages as read:", error);
    }
  };

  const handleSetActiveConversation = (conversationId: string | null) => {
    console.log("ChatProvider: Setting active conversation:", conversationId);

    if (activeConversation && socketService.isConnected()) {
      console.log(
        "ChatProvider: Leaving previous conversation:",
        activeConversation
      );
      socketService.leaveConversation(activeConversation);
    }

    setActiveConversation(conversationId);

    if (conversationId) {
      if (socketService.isConnected()) {
        console.log(
          "ChatProvider: Joining new conversation via socket:",
          conversationId
        );
        socketService.joinConversation(conversationId);
      }
      loadMessages(conversationId);
    } else {
      setMessages([]);
    }
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        messages,
        unreadCount,
        isConnected,
        loading,
        setActiveConversation: handleSetActiveConversation,
        loadConversations,
        loadMessages,
        sendMessage: sendMessageHandler,
        markAsRead,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
}
