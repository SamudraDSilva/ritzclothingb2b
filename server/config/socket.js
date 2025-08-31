const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

let io;

const initializeSocket = (server) => {
  console.log('Initializing Socket.io server...');
  
  io = socketIo(server, {
    cors: {
      origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
      methods: ["GET", "POST"],
      credentials: true
    },
    allowEIO3: true,
    transports: ['websocket', 'polling']
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        console.log('Socket connection rejected: No token provided');
        return next(new Error('Authentication error: No token provided'));
      }

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        console.log('Socket connection rejected: User not found');
        return next(new Error('Authentication error: User not found'));
      }

      socket.userId = user._id.toString();
      socket.user = user;
      console.log(`Socket authenticated for user: ${user._id} (${user.email})`);
      next();
    } catch (error) {
      console.log('Socket authentication error:', error.message);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId} (Socket ID: ${socket.id})`);

    // Join user to their personal room
    socket.join(`user_${socket.userId}`);
    console.log(`User ${socket.userId} joined personal room`);

    // Handle joining conversations
    socket.on('join_conversation', (conversationId) => {
      console.log(`User ${socket.userId} joining conversation: ${conversationId}`);
      socket.join(conversationId);
    });

    // Handle leaving conversations
    socket.on('leave_conversation', (conversationId) => {
      console.log(`User ${socket.userId} leaving conversation: ${conversationId}`);
      socket.leave(conversationId);
    });

    // Handle sending messages
    socket.on('send_message', async (messageData) => {
      try {
        console.log(`User ${socket.userId} sending message:`, messageData);
        
        // Emit to conversation room
        socket.to(messageData.conversationId).emit('new_message', {
          ...messageData,
          senderId: socket.userId,
          timestamp: new Date()
        });

        // Emit notification to receiver if they're online
        if (messageData.receiverId) {
          socket.to(`user_${messageData.receiverId}`).emit('message_notification', {
            senderId: socket.userId,
            senderName: `${socket.user.firstName} ${socket.user.lastName}`,
            conversationId: messageData.conversationId,
            preview: messageData.content.substring(0, 50)
          });
        }
      } catch (error) {
        console.error('Error handling send_message:', error);
        socket.emit('message_error', { error: error.message });
      }
    });

    // Handle typing indicators
    socket.on('typing_start', (data) => {
      socket.to(data.conversationId).emit('user_typing', {
        userId: socket.userId,
        userName: `${socket.user.firstName} ${socket.user.lastName}`
      });
    });

    socket.on('typing_stop', (data) => {
      socket.to(data.conversationId).emit('user_stop_typing', {
        userId: socket.userId
      });
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      console.log(`User disconnected: ${socket.userId} (Socket ID: ${socket.id}) - Reason: ${reason}`);
    });

    // Handle connection errors
    socket.on('error', (error) => {
      console.error(`Socket error for user ${socket.userId}:`, error);
    });
  });

  console.log('Socket.io server initialized successfully');
  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

module.exports = { initializeSocket, getIO };