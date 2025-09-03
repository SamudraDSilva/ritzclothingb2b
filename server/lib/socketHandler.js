const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const MessageService = require("../services/messageService");

class SocketHandler {
  constructor(server) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true,
      },
    });

    this.userSockets = new Map();
    this.setupEventHandlers();
  }

  setupEventHandlers() {
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;

        if (!token) {
          return next(new Error("Authentication token required"));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId).select("-password");

        if (!user) {
          return next(new Error("User not found"));
        }

        socket.userId = user._id.toString();
        socket.user = user;
        next();
      } catch (error) {
        console.error("Socket authentication error:", error);
        next(new Error("Authentication failed"));
      }
    });

    this.io.on("connection", (socket) => {
      console.log(`User ${socket.userId} connected with socket ${socket.id}`);
      this.userSockets.set(socket.userId, socket.id);
      socket.join(`user_${socket.userId}`);

      socket.on("joinConversation", (conversationId) => {
        console.log(
          `User ${socket.userId} joining conversation ${conversationId}`
        );
        socket.join(conversationId);
        console.log(`Current rooms for socket ${socket.id}:`, socket.rooms);
      });

      socket.on("leaveConversation", (conversationId) => {
        console.log(
          `User ${socket.userId} leaving conversation ${conversationId}`
        );
        socket.leave(conversationId);
      });

      socket.on("sendMessage", async (messageData) => {
        try {
          console.log(`User ${socket.userId} sending message:`, messageData);
          const message = await MessageService.sendMessage(
            socket.userId,
            messageData
          );
          console.log(
            `SocketHandler: Broadcasting to ${message.conversationId}:`,
            message
          );
          this.io.to(message.conversationId).emit("newMessage", message);

          const receiverSocketId = this.userSockets.get(
            message.receiverId._id?.toString() || message.receiverId
          );
          if (receiverSocketId) {
            const receiverSocket =
              this.io.sockets.sockets.get(receiverSocketId);
            if (
              receiverSocket &&
              !receiverSocket.rooms.has(message.conversationId)
            ) {
              receiverSocket.emit("messageNotification", {
                message,
                conversationId: message.conversationId,
              });
            }
          }
        } catch (error) {
          console.error("Error sending message via socket:", error);
          socket.emit("messageError", { error: error.message });
        }
      });

      socket.on("markAsRead", async (conversationId) => {
        try {
          console.log(
            `User ${socket.userId} marking messages as read for ${conversationId}`
          );
          await MessageService.markMessagesAsRead(
            conversationId,
            socket.userId
          );
          this.io.to(conversationId).emit("messagesRead", {
            conversationId,
            userId: socket.userId,
          });
        } catch (error) {
          console.error("Error marking messages as read:", error);
          socket.emit("markAsReadError", { error: error.message });
        }
      });

      socket.on("typing", (data) => {
        socket.to(data.conversationId).emit("userTyping", {
          conversationId: data.conversationId,
          userId: socket.userId,
          typing: data.typing,
        });
      });

      socket.on("disconnect", (reason) => {
        console.log(`User ${socket.userId} disconnected: ${reason}`);
        this.userSockets.delete(socket.userId);
      });
    });
  }

  sendNotificationToUser(userId, event, data) {
    const socketId = this.userSockets.get(userId.toString());
    if (socketId) {
      this.io.to(socketId).emit(event, data);
    }
  }

  sendToConversation(conversationId, event, data) {
    this.io.to(conversationId).emit(event, data);
  }
}

module.exports = SocketHandler;
