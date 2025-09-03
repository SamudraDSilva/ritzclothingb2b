const Message = require("../models/Message");
const User = require("../models/User");
const mongoose = require("mongoose");

class MessageService {
  static generateConversationId(userId1, userId2) {
    const sortedIds = [userId1.toString(), userId2.toString()].sort();
    return `conv_${sortedIds[0]}_${sortedIds[1]}`;
  }

  static async sendMessage(senderId, messageData) {
    try {
      console.log(`Sending message from ${senderId}:`, messageData);

      const {
        receiverId,
        content,
        messageType = "text",
        fileUrl = "",
        fileName = "",
        conversationId,
        relatedOrderId,
        relatedQuoteId,
      } = messageData;

      if (!receiverId || !content || !conversationId) {
        throw new Error(
          "Receiver ID, content, and conversation ID are required"
        );
      }

      let actualReceiverId = receiverId;
      let finalConversationId = conversationId;

      // Handle admin user lookup
      let adminUser = await User.findOne({ role: "admin" });
      if (!adminUser) {
        console.log("MessageService: Creating default admin user...");
        const bcrypt = require("bcrypt");
        const hashedPassword = await bcrypt.hash("admin123", 10);

        adminUser = new User({
          email: "admin@ritzclothing.com",
          password: hashedPassword,
          firstName: "Admin",
          lastName: "Support",
          companyName: "Ritz Clothing",
          businessType: "Manufacturer",
          address: "Ritz Clothing HQ",
          role: "admin",
          verified: true,
        });

        await adminUser.save();
        console.log("MessageService: Admin user created:", adminUser._id);
      }

      // Replace admin-support-user or validate receiverId
      if (
        receiverId === "admin-support-user" ||
        senderId === adminUser._id.toString()
      ) {
        console.log("MessageService: Handling support conversation...");
        const userId =
          receiverId === "admin-support-user" ? senderId : receiverId;
        actualReceiverId =
          receiverId === "admin-support-user"
            ? adminUser._id.toString()
            : receiverId;
        finalConversationId = this.generateConversationId(
          userId,
          adminUser._id
        );
      } else {
        const receiver = await User.findById(receiverId);
        if (!receiver) {
          throw new Error("Receiver not found");
        }
        actualReceiverId = receiver._id.toString();
        finalConversationId =
          finalConversationId ||
          this.generateConversationId(senderId, receiverId);
      }

      const message = new Message({
        senderId,
        receiverId: actualReceiverId,
        content,
        messageType,
        fileUrl,
        fileName,
        conversationId: finalConversationId,
        relatedOrderId: relatedOrderId || null,
        relatedQuoteId: relatedQuoteId || null,
        isRead: false,
      });

      const savedMessage = await message.save();

      const populatedMessage = await Message.findById(savedMessage._id)
        .populate("senderId", "firstName lastName email role companyName")
        .populate("receiverId", "firstName lastName email role companyName");

      console.log(
        `Message sent successfully: ${savedMessage._id}, conversationId: ${finalConversationId}`
      );
      return populatedMessage;
    } catch (error) {
      console.error("Error in MessageService.sendMessage:", error);
      throw error;
    }
  }

  static async getConversationMessages(
    conversationId,
    userId,
    page = 1,
    limit = 50
  ) {
    try {
      console.log(
        `Fetching messages for conversation ${conversationId}, user ${userId}`
      );

      const skip = (page - 1) * limit;
      const userObjectId = new mongoose.Types.ObjectId(userId);

      let query = {
        conversationId,
        $or: [{ senderId: userObjectId }, { receiverId: userObjectId }],
      };

      const user = await User.findById(userId);
      if (user && user.role === "admin") {
        const adminUser = await User.findOne({ role: "admin" });
        if (adminUser) {
          query.$or.push(
            { senderId: adminUser._id },
            { receiverId: adminUser._id }
          );
        }
      }

      const messages = await Message.find(query)
        .populate("senderId", "firstName lastName email role companyName")
        .populate("receiverId", "firstName lastName email role companyName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      console.log(
        `Found ${messages.length} messages for conversation ${conversationId}`
      );
      return messages.reverse();
    } catch (error) {
      console.error("Error fetching conversation messages:", error);
      throw error;
    }
  }

  static async getUserConversations(userId) {
    try {
      console.log(`Fetching conversations for user ${userId}`);

      const userObjectId = new mongoose.Types.ObjectId(userId);
      const user = await User.findById(userId);

      let query = {
        $or: [{ senderId: userObjectId }, { receiverId: userObjectId }],
      };

      if (user && user.role === "admin") {
        const adminUser = await User.findOne({ role: "admin" });
        if (adminUser) {
          query.$or.push(
            { senderId: adminUser._id },
            { receiverId: adminUser._id }
          );
        }
      }

      const conversations = await Message.aggregate([
        { $match: query },
        { $sort: { createdAt: -1 } },
        {
          $group: {
            _id: "$conversationId",
            lastMessage: { $first: "$$ROOT" },
            unreadCount: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$receiverId", userObjectId] },
                      { $eq: ["$isRead", false] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "lastMessage.senderId",
            foreignField: "_id",
            as: "sender",
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "lastMessage.receiverId",
            foreignField: "_id",
            as: "receiver",
          },
        },
        { $sort: { "lastMessage.createdAt": -1 } },
      ]);

      console.log(
        `Found ${conversations.length} conversations for user ${userId}`
      );
      return conversations;
    } catch (error) {
      console.error("Error fetching user conversations:", error);
      throw error;
    }
  }

  static async markMessagesAsRead(conversationId, userId) {
    try {
      console.log(
        `Marking messages as read for conversation ${conversationId}, user ${userId}`
      );

      const userObjectId = new mongoose.Types.ObjectId(userId);
      const user = await User.findById(userId);

      let query = {
        conversationId,
        receiverId: userObjectId,
        isRead: false,
      };

      if (user && user.role === "admin") {
        const adminUser = await User.findOne({ role: "admin" });
        if (adminUser) {
          query.$or = [
            { receiverId: userObjectId },
            { receiverId: adminUser._id },
          ];
        }
      }

      const result = await Message.updateMany(query, { isRead: true });

      console.log(`Marked ${result.modifiedCount} messages as read`);
      return result;
    } catch (error) {
      console.error("Error marking messages as read:", error);
      throw error;
    }
  }

  static async getUnreadMessageCount(userId) {
    try {
      const userObjectId = new mongoose.Types.ObjectId(userId);
      const user = await User.findById(userId);

      let query = { receiverId: userObjectId, isRead: false };

      if (user && user.role === "admin") {
        const adminUser = await User.findOne({ role: "admin" });
        if (adminUser) {
          query.$or = [
            { receiverId: userObjectId },
            { receiverId: adminUser._id },
          ];
        }
      }

      const count = await Message.countDocuments(query);

      console.log(`User ${userId} has ${count} unread messages`);
      return count;
    } catch (error) {
      console.error("Error getting unread message count:", error);
      throw error;
    }
  }

  static async clearChatHistory(conversationId, userId) {
    try {
      console.log(
        `Clearing chat history for conversation ${conversationId} by user ${userId}`
      );

      const userObjectId = new mongoose.Types.ObjectId(userId);
      const user = await User.findById(userId);

      let query = {
        conversationId,
        $or: [{ senderId: userObjectId }, { receiverId: userObjectId }],
      };

      if (user && user.role === "admin") {
        const adminUser = await User.findOne({ role: "admin" });
        if (adminUser) {
          query.$or.push(
            { senderId: adminUser._id },
            { receiverId: adminUser._id }
          );
        }
      }

      const result = await Message.deleteMany(query);

      console.log(
        `Deleted ${result.deletedCount} messages from conversation ${conversationId}`
      );
      return result;
    } catch (error) {
      console.error("Error clearing chat history:", error);
      throw error;
    }
  }
}

module.exports = MessageService;
