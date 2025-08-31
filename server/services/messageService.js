const Message = require('../models/Message');
const User = require('../models/User');
const mongoose = require('mongoose');

class MessageService {
  static async sendMessage(senderId, messageData) {
    try {
      console.log(`Sending message from ${senderId}:`, messageData);

      const { receiverId, content, messageType = 'text', fileUrl = '', fileName = '', conversationId, relatedOrderId, relatedQuoteId } = messageData;

      // Validate required fields
      if (!receiverId || !content || !conversationId) {
        throw new Error('Receiver ID, content, and conversation ID are required');
      }

      // Handle support conversations - create or find admin user
      let actualReceiverId = receiverId;
      if (receiverId === 'admin-support-user') {
        console.log('MessageService: Looking for admin/support user...');
        let adminUser = await User.findOne({ role: 'admin' });

        if (!adminUser) {
          console.log('MessageService: Creating default admin user...');
          // Create a default admin user if it doesn't exist
          const bcrypt = require('bcrypt');
          const hashedPassword = await bcrypt.hash('admin123', 10);

          adminUser = new User({
            email: 'admin@ritzclothing.com',
            password: hashedPassword,
            firstName: 'Admin',
            lastName: 'Support',
            companyName: 'Ritz Clothing',
            businessType: 'Manufacturer',
            address: 'Ritz Clothing HQ',
            role: 'admin',
            verified: true
          });

          await adminUser.save();
          console.log('MessageService: Admin user created:', adminUser._id);
        }

        actualReceiverId = adminUser._id;
        console.log('MessageService: Using admin user ID:', actualReceiverId);
      } else {
        // Verify receiver exists
        const receiver = await User.findById(receiverId);
        if (!receiver) {
          throw new Error('Receiver not found');
        }
      }

      const message = new Message({
        senderId,
        receiverId: actualReceiverId,
        content,
        messageType,
        fileUrl,
        fileName,
        conversationId,
        relatedOrderId: relatedOrderId || null,
        relatedQuoteId: relatedQuoteId || null
      });

      const savedMessage = await message.save();

      // Populate sender and receiver info
      const populatedMessage = await Message.findById(savedMessage._id)
        .populate('senderId', 'firstName lastName email role')
        .populate('receiverId', 'firstName lastName email role');

      console.log(`Message sent successfully: ${savedMessage._id}`);
      return populatedMessage;
    } catch (error) {
      console.error('Error in MessageService.sendMessage:', error);
      throw error;
    }
  }

  static async getConversationMessages(conversationId, userId, page = 1, limit = 50) {
    try {
      console.log(`Fetching messages for conversation ${conversationId}, user ${userId}`);

      const skip = (page - 1) * limit;

      // Only allow users to see messages from conversations they are part of
      const userObjectId = new mongoose.Types.ObjectId(userId);
      
      const messages = await Message.find({ 
        conversationId,
        $or: [
          { senderId: userObjectId },
          { receiverId: userObjectId }
        ]
      })
        .populate('senderId', 'firstName lastName email role')
        .populate('receiverId', 'firstName lastName email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      console.log(`Found ${messages.length} messages for conversation ${conversationId}`);
      return messages.reverse(); // Return in chronological order
    } catch (error) {
      console.error('Error fetching conversation messages:', error);
      throw error;
    }
  }

  static async getUserConversations(userId) {
    try {
      console.log(`Fetching conversations for user ${userId}`);

      const userObjectId = new mongoose.Types.ObjectId(userId);

      // Get all conversations where user is sender or receiver
      const conversations = await Message.aggregate([
        {
          $match: {
            $or: [
              { senderId: userObjectId },
              { receiverId: userObjectId }
            ]
          }
        },
        {
          $sort: { createdAt: -1 }
        },
        {
          $group: {
            _id: '$conversationId',
            lastMessage: { $first: '$$ROOT' },
            unreadCount: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ['$receiverId', userObjectId] },
                      { $eq: ['$isRead', false] }
                    ]
                  },
                  1,
                  0
                ]
              }
            }
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'lastMessage.senderId',
            foreignField: '_id',
            as: 'sender'
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'lastMessage.receiverId',
            foreignField: '_id',
            as: 'receiver'
          }
        },
        {
          $sort: { 'lastMessage.createdAt': -1 }
        }
      ]);

      console.log(`Found ${conversations.length} conversations for user ${userId}`);
      return conversations;
    } catch (error) {
      console.error('Error fetching user conversations:', error);
      throw error;
    }
  }

  static async markMessagesAsRead(conversationId, userId) {
    try {
      console.log(`Marking messages as read for conversation ${conversationId}, user ${userId}`);

      const userObjectId = new mongoose.Types.ObjectId(userId);

      const result = await Message.updateMany(
        {
          conversationId,
          receiverId: userObjectId,
          isRead: false
        },
        {
          isRead: true
        }
      );

      console.log(`Marked ${result.modifiedCount} messages as read`);
      return result;
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }

  static generateConversationId(userId1, userId2) {
    // Generate consistent conversation ID regardless of order
    const sortedIds = [userId1.toString(), userId2.toString()].sort();
    return `conv_${sortedIds[0]}_${sortedIds[1]}`;
  }

  static async getUnreadMessageCount(userId) {
    try {
      const userObjectId = new mongoose.Types.ObjectId(userId);
      
      const count = await Message.countDocuments({
        receiverId: userObjectId,
        isRead: false
      });

      console.log(`User ${userId} has ${count} unread messages`);
      return count;
    } catch (error) {
      console.error('Error getting unread message count:', error);
      throw error;
    }
  }

  static async clearChatHistory(conversationId, userId) {
    try {
      console.log(`Clearing chat history for conversation ${conversationId} by user ${userId}`);

      const userObjectId = new mongoose.Types.ObjectId(userId);

      // Only allow users to clear conversations they are part of
      const result = await Message.deleteMany({
        conversationId,
        $or: [
          { senderId: userObjectId },
          { receiverId: userObjectId }
        ]
      });

      console.log(`Deleted ${result.deletedCount} messages from conversation ${conversationId}`);
      return result;
    } catch (error) {
      console.error('Error clearing chat history:', error);
      throw error;
    }
  }
}

module.exports = MessageService;