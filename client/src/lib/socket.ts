// @/lib/socket.ts
import { io, Socket } from "socket.io-client";

class SocketService {
  private socket: Socket | null = null;
  private token: string | null = null;

  connect(token: string): Socket {
    console.log("SocketService: Attempting to connect with token:", !!token);

    if (this.socket?.connected) {
      console.log("SocketService: Already connected");
      return this.socket;
    }

    this.token = token;

    // Replace with your actual backend URL
    const serverUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    this.socket = io(serverUrl, {
      auth: {
        token: token,
      },
      transports: ["websocket", "polling"],
      timeout: 20000,
      forceNew: true,
    });

    this.socket.on("connect", () => {
      console.log("SocketService: Connected to server");
    });

    this.socket.on("disconnect", (reason) => {
      console.log("SocketService: Disconnected:", reason);
    });

    this.socket.on("connect_error", (error) => {
      console.error("SocketService: Connection error:", error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      console.log("SocketService: Disconnecting");
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Message events
  sendMessage(messageData: any) {
    if (this.socket?.connected) {
      console.log("SocketService: Sending message:", messageData);
      this.socket.emit("sendMessage", messageData);
    } else {
      console.error("SocketService: Cannot send message - not connected");
      throw new Error("Socket not connected");
    }
  }

  onNewMessage(callback: (message: any) => void) {
    if (this.socket) {
      this.socket.on("newMessage", callback);
    }
  }

  onMessageNotification(callback: (notification: any) => void) {
    if (this.socket) {
      this.socket.on("messageNotification", callback);
    }
  }

  onMessagesRead(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on("messagesRead", callback);
    }
  }

  // Conversation events
  joinConversation(conversationId: string) {
    if (this.socket?.connected) {
      console.log("SocketService: Joining conversation:", conversationId);
      this.socket.emit("joinConversation", conversationId);
    }
  }

  leaveConversation(conversationId: string) {
    if (this.socket?.connected) {
      console.log("SocketService: Leaving conversation:", conversationId);
      this.socket.emit("leaveConversation", conversationId);
    }
  }

  markAsRead(conversationId: string) {
    if (this.socket?.connected) {
      console.log("SocketService: Marking as read:", conversationId);
      this.socket.emit("markAsRead", conversationId);
    }
  }

  // Typing events
  startTyping(conversationId: string) {
    if (this.socket?.connected) {
      this.socket.emit("typing", { conversationId, typing: true });
    }
  }

  stopTyping(conversationId: string) {
    if (this.socket?.connected) {
      this.socket.emit("typing", { conversationId, typing: false });
    }
  }

  onTyping(
    callback: (data: {
      conversationId: string;
      userId: string;
      typing: boolean;
    }) => void
  ) {
    if (this.socket) {
      this.socket.on("userTyping", callback);
    }
  }
}

export default new SocketService();
