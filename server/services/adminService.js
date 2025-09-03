// server/services/adminService.js (Updated with fixes for population paths)

const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Quote = require("../models/Quote");
const Review = require("../models/Review");
const Message = require("../models/Message");

class AdminService {
  // Fix for AdminService.js - getDashboardStats method

  static async getDashboardStats() {
    try {
      console.log("AdminService: Calculating dashboard statistics");

      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfLastMonth = new Date(
        now.getFullYear(),
        now.getMonth() - 1,
        1
      );
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

      // FIX: Check what role value your users actually have
      // Try both "user" and "customer" to see which works
      console.log("AdminService: Checking user roles...");

      // First, let's see what roles exist in your database
      const allRoles = await User.distinct("role");
      console.log("AdminService: Available user roles:", allRoles);

      // Try to count with different possible role values
      const totalUsersAll = await User.countDocuments();
      const totalUsersWithUserRole = await User.countDocuments({
        role: "user",
      });
      const totalUsersWithCustomerRole = await User.countDocuments({
        role: "customer",
      });
      const totalUsersWithoutRole = await User.countDocuments({
        role: { $exists: false },
      });

      console.log("AdminService: User counts by role:", {
        total: totalUsersAll,
        roleUser: totalUsersWithUserRole,
        roleCustomer: totalUsersWithCustomerRole,
        noRole: totalUsersWithoutRole,
        availableRoles: allRoles,
      });

      // Use the correct role based on what exists in your database
      let totalCustomers = 0;
      if (totalUsersWithUserRole > 0) {
        totalCustomers = totalUsersWithUserRole;
        console.log("AdminService: Using 'user' role for customers");
      } else if (totalUsersWithCustomerRole > 0) {
        totalCustomers = totalUsersWithCustomerRole;
        console.log("AdminService: Using 'customer' role for customers");
      } else {
        // If no role field, count all users excluding admins
        totalCustomers = await User.countDocuments({
          $or: [{ role: { $ne: "admin" } }, { role: { $exists: false } }],
        });
        console.log("AdminService: Counting non-admin users as customers");
      }

      // Get total counts
      const totalOrders = await Order.countDocuments();
      const totalProducts = await Product.countDocuments();
      const activeProducts = await Product.countDocuments({ isActive: true });

      // Get this month's new customers and orders - use same role logic
      let newCustomersThisMonth = 0;
      if (totalUsersWithUserRole > 0) {
        newCustomersThisMonth = await User.countDocuments({
          role: "user",
          createdAt: { $gte: startOfMonth },
        });
      } else if (totalUsersWithCustomerRole > 0) {
        newCustomersThisMonth = await User.countDocuments({
          role: "customer",
          createdAt: { $gte: startOfMonth },
        });
      } else {
        newCustomersThisMonth = await User.countDocuments({
          $or: [{ role: { $ne: "admin" } }, { role: { $exists: false } }],
          createdAt: { $gte: startOfMonth },
        });
      }

      const newOrdersThisMonth = await Order.countDocuments({
        createdAt: { $gte: startOfMonth },
      });

      // Calculate revenue - check your Order model field names
      console.log("AdminService: Checking order schema...");
      const sampleOrder = await Order.findOne().lean();
      if (sampleOrder) {
        console.log(
          "AdminService: Sample order structure:",
          Object.keys(sampleOrder)
        );
      }

      // Try different possible field names for order total
      const revenueFields = ["totalAmount", "total", "amount", "price"];
      let totalRevenue = 0;

      for (const field of revenueFields) {
        const revenueResult = await Order.aggregate([
          { $match: { [field]: { $exists: true, $ne: null } } },
          { $group: { _id: null, total: { $sum: `$${field}` } } },
        ]);

        if (revenueResult.length > 0 && revenueResult[0].total > 0) {
          totalRevenue = revenueResult[0].total;
          console.log(
            `AdminService: Found revenue using field '${field}':`,
            totalRevenue
          );
          break;
        }
      }

      if (totalRevenue === 0) {
        console.log(
          "AdminService: No revenue found - checking order status field"
        );
        // Maybe you need to filter by status
        const statusFields = ["completed", "delivered", "paid"];

        for (const status of statusFields) {
          for (const field of revenueFields) {
            const revenueResult = await Order.aggregate([
              {
                $match: {
                  status: status,
                  [field]: { $exists: true, $ne: null },
                },
              },
              { $group: { _id: null, total: { $sum: `$${field}` } } },
            ]);

            if (revenueResult.length > 0 && revenueResult[0].total > 0) {
              totalRevenue = revenueResult[0].total;
              console.log(
                `AdminService: Found revenue with status '${status}' and field '${field}':`,
                totalRevenue
              );
              break;
            }
          }
          if (totalRevenue > 0) break;
        }
      }

      // Calculate revenue growth (similar logic for last month)
      let thisMonthRevenue = 0;
      let lastMonthRevenue = 0;

      // Use the field that worked for total revenue
      const workingField =
        revenueFields.find(async (field) => {
          const test = await Order.aggregate([
            { $match: { [field]: { $exists: true, $ne: null } } },
            { $limit: 1 },
          ]);
          return test.length > 0;
        }) || "totalAmount";

      // Calculate monthly revenues
      const lastMonthRevenueResult = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
            [workingField]: { $exists: true, $ne: null },
          },
        },
        { $group: { _id: null, total: { $sum: `$${workingField}` } } },
      ]);

      const thisMonthRevenueResult = await Order.aggregate([
        {
          $match: {
            createdAt: { $gte: startOfMonth },
            [workingField]: { $exists: true, $ne: null },
          },
        },
        { $group: { _id: null, total: { $sum: `$${workingField}` } } },
      ]);

      lastMonthRevenue =
        lastMonthRevenueResult.length > 0 ? lastMonthRevenueResult[0].total : 0;
      thisMonthRevenue =
        thisMonthRevenueResult.length > 0 ? thisMonthRevenueResult[0].total : 0;

      const revenueGrowth =
        lastMonthRevenue > 0
          ? Math.round(
              ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100
            )
          : 0;

      const stats = {
        totalCustomers,
        totalOrders,
        totalProducts,
        activeProducts,
        totalRevenue,
        newCustomersThisMonth,
        newOrdersThisMonth,
        revenueGrowth,
      };

      console.log("AdminService: Final dashboard stats:", stats);
      return stats;
    } catch (error) {
      console.error("AdminService: Error calculating dashboard stats:", error);
      throw error;
    }
  }

  // Also fix the getCustomers method to use the same role logic
  static async getCustomers(page = 1, limit = 20, search = "") {
    try {
      console.log("AdminService: Fetching customers with search:", search);

      const skip = (page - 1) * limit;

      // Use the same role detection logic
      const allRoles = await User.distinct("role");
      console.log("AdminService: Available roles for customers:", allRoles);

      let roleQuery;
      if (allRoles.includes("user")) {
        roleQuery = { role: "user" };
      } else if (allRoles.includes("customer")) {
        roleQuery = { role: "customer" };
      } else {
        // Exclude admins
        roleQuery = {
          $or: [{ role: { $ne: "admin" } }, { role: { $exists: false } }],
        };
      }

      let query = roleQuery;

      if (search) {
        query = {
          ...roleQuery,
          $or: [
            { firstName: { $regex: search, $options: "i" } },
            { lastName: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { companyName: { $regex: search, $options: "i" } },
          ],
        };
      }

      const customers = await User.find(query)
        .select("-password -refreshTokens")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      // Calculate stats for each customer (this part looks correct)
      for (let customer of customers) {
        const orders = await Order.find({
          userId: customer._id,
        }).lean();

        customer.orderCount = orders.length;
        customer.totalSpent = orders.reduce(
          (sum, order) =>
            sum + (order.totalAmount || order.total || order.amount || 0),
          0
        );

        const reviews = await Review.find({
          userId: customer._id,
          isRemoved: { $ne: true },
        }).lean();
        customer.totalReviews = reviews.length;
      }

      const totalCustomers = await User.countDocuments(query);

      console.log("AdminService: Found", customers.length, "customers");
      return {
        customers,
        totalCustomers,
        currentPage: page,
        totalPages: Math.ceil(totalCustomers / limit),
      };
    } catch (error) {
      console.error("AdminService: Error fetching customers:", error);
      throw error;
    }
  }

  static async getPendingItems() {
    try {
      console.log("AdminService: Fetching pending items");

      // Get pending quotes
      const pendingQuotes = await Quote.find({ status: "pending" })
        .populate("userId", "firstName lastName email")
        .populate("productId", "name")
        .sort({ createdAt: -1 })
        .limit(5);

      // Get processing orders
      const processingOrders = await Order.find({ status: "processing" })
        .populate("userId", "firstName lastName email")
        .sort({ createdAt: -1 })
        .limit(5);

      // Get unread messages (admin hasn't replied)
      const unreadMessages = await Message.find({
        type: "support",
        // Find messages where the last message is from a user (not admin)
      })
        .populate("senderId", "firstName lastName email")
        .sort({ createdAt: -1 })
        .limit(5);

      console.log("AdminService: Pending items fetched");
      return {
        pendingQuotes,
        processingOrders,
        unreadMessages,
      };
    } catch (error) {
      console.error("AdminService: Error fetching pending items:", error);
      throw error;
    }
  }

  static async getCustomers(page = 1, limit = 20, search = "") {
    try {
      console.log("AdminService: Fetching customers with search:", search);

      const skip = (page - 1) * limit;
      let query = { role: "customer" };

      if (search) {
        query.$or = [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { companyName: { $regex: search, $options: "i" } },
        ];
      }

      const customers = await User.find(query)
        .select("-password -refreshTokens")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean();

      // Calculate orderCount, totalSpent, and totalReviews for each customer
      for (let customer of customers) {
        const orders = await Order.find({
          userId: customer._id,
          status: "delivered",
        }).lean();
        customer.orderCount = orders.length;
        customer.totalSpent = orders.reduce(
          (sum, order) => sum + (order.totalAmount || 0),
          0
        );
        const reviews = await Review.find({
          userId: customer._id,
          isRemoved: { $ne: true },
        }).lean();
        customer.totalReviews = reviews.length;
        console.log(
          `AdminService: Customer ${customer._id}: orders=${customer.orderCount}, totalSpent=${customer.totalSpent}, reviews=${customer.totalReviews}`
        );
      }

      const totalCustomers = await User.countDocuments(query);

      console.log("AdminService: Found", customers.length, "customers");
      return {
        customers,
        totalCustomers,
        currentPage: page,
        totalPages: Math.ceil(totalCustomers / limit),
      };
    } catch (error) {
      console.error("AdminService: Error fetching customers:", error);
      throw error;
    }
  }

  static async getCustomerDetails(customerId) {
    try {
      console.log(`AdminService: Fetching details for customer ${customerId}`);

      const customer = await User.findById(customerId)
        .select("-password -refreshTokens")
        .lean();

      if (!customer) {
        throw new Error("Customer not found");
      }

      const orders = await Order.find({
        userId: customerId,
        status: "delivered",
      }).lean();
      const reviews = await Review.find({
        userId: customerId,
        isRemoved: { $ne: true },
      }).lean();
      const recentOrders = await Order.find({ userId: customerId })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean();
      const recentMessages = []; // Placeholder, as messages aren't implemented

      const stats = {
        totalOrders: orders.length,
        totalSpent: orders.reduce(
          (sum, order) => sum + (order.totalAmount || 0),
          0
        ),
        totalReviews: reviews.length,
      };

      console.log(`AdminService: Customer ${customerId} stats:`, stats);

      return {
        customer,
        stats,
        recentOrders,
        recentMessages,
      };
    } catch (error) {
      console.error("AdminService: Error fetching customer details:", error);
      throw error;
    }
  }

  static async getQuotes(status = "", page = 1, limit = 50) {
    try {
      console.log("AdminService: Fetching quotes with status:", status);

      const skip = (page - 1) * limit;
      let query = {};

      if (status && status !== "all") {
        query.status = status;
      }

      const quotes = await Quote.find(query)
        .populate("userId", "firstName lastName email")
        .populate("productId", "name image")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const totalQuotes = await Quote.countDocuments(query);

      console.log("AdminService: Found", quotes.length, "quotes");
      return {
        quotes,
        totalQuotes,
        currentPage: page,
        totalPages: Math.ceil(totalQuotes / limit),
      };
    } catch (error) {
      console.error("AdminService: Error fetching quotes:", error);
      throw error;
    }
  }

  static async getQuoteDetails(quoteId) {
    try {
      console.log("AdminService: Fetching quote details for:", quoteId);

      const quote = await Quote.findById(quoteId)
        .populate("userId", "firstName lastName email company")
        .populate("productId", "name image price");

      if (!quote) {
        throw new Error("Quote not found");
      }

      console.log("AdminService: Quote details fetched for:", quoteId);
      return quote;
    } catch (error) {
      console.error("AdminService: Error fetching quote details:", error);
      throw error;
    }
  }

  static async updateQuoteStatus(quoteId, status, notes = "") {
    try {
      console.log(
        "AdminService: Updating quote status:",
        quoteId,
        "to:",
        status
      );

      const quote = await Quote.findByIdAndUpdate(
        quoteId,
        {
          status,
          adminNotes: notes,
          updatedAt: new Date(),
        },
        { new: true }
      )
        .populate("userId", "firstName lastName email")
        .populate("productId", "name image");

      if (!quote) {
        throw new Error("Quote not found");
      }

      console.log("AdminService: Quote status updated:", quoteId);
      return quote;
    } catch (error) {
      console.error("AdminService: Error updating quote status:", error);
      throw error;
    }
  }

  static async getOrders(filters = {}) {
    try {
      console.log("AdminService: Fetching orders with filters:", filters);

      const {
        page = 1,
        limit = 20,
        status,
        dateFrom,
        dateTo,
        customerId,
        productId,
      } = filters;
      const skip = (page - 1) * limit;
      let query = {};

      if (status && status !== "all") {
        query.status = status;
      }

      if (dateFrom || dateTo) {
        query.createdAt = {};
        if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
        if (dateTo) query.createdAt.$lte = new Date(dateTo);
      }

      if (customerId) {
        query.userId = customerId;
      }

      if (productId) {
        query.productId = productId;
      }

      const orders = await Order.find(query)
        .populate("userId", "firstName lastName email")
        .populate("productId", "name image") // Fixed: Changed from 'items.product' to 'productId'
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      const totalOrders = await Order.countDocuments(query);

      console.log("AdminService: Found", orders.length, "orders");
      return {
        orders,
        totalOrders,
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalOrders / parseInt(limit)),
      };
    } catch (error) {
      console.error("AdminService: Error fetching orders:", error);
      throw error;
    }
  }

  static async updateOrderStatus(orderId, status, notes = "") {
    try {
      console.log(
        "AdminService: Updating order status:",
        orderId,
        "to:",
        status
      );

      const order = await Order.findByIdAndUpdate(
        orderId,
        {
          status,
          $push: {
            timeline: {
              status,
              date: new Date(),
              notes,
            },
          },
        },
        { new: true }
      )
        .populate("userId", "firstName lastName email")
        .populate("productId", "name image"); // Fixed: Changed from 'items.productId' to 'productId'

      if (!order) {
        throw new Error("Order not found");
      }

      console.log("AdminService: Order status updated:", orderId);
      return order;
    } catch (error) {
      console.error("AdminService: Error updating order status:", error);
      throw error;
    }
  }

  static async getSupportConversations(page = 1, limit = 20) {
    try {
      console.log("AdminService: Fetching support conversations");

      const skip = (page - 1) * limit;

      // Get unique conversations by grouping messages
      const conversations = await Message.aggregate([
        { $match: { type: "support" } },
        {
          $group: {
            _id: "$conversationId",
            lastMessage: { $last: "$content" },
            lastMessageDate: { $last: "$createdAt" },
            senderId: { $last: "$senderId" },
            messageCount: { $sum: 1 },
          },
        },
        { $sort: { lastMessageDate: -1 } },
        { $skip: skip },
        { $limit: limit },
      ]);

      // Populate sender information
      await Message.populate(conversations, {
        path: "senderId",
        select: "firstName lastName email",
      });

      const totalCount = await Message.distinct("conversationId", {
        type: "support",
      });

      console.log("AdminService: Found", conversations.length, "conversations");
      return {
        conversations,
        totalCount: totalCount.length,
        currentPage: page,
        totalPages: Math.ceil(totalCount.length / limit),
      };
    } catch (error) {
      console.error(
        "AdminService: Error fetching support conversations:",
        error
      );
      throw error;
    }
  }

  static async getConversationMessages(conversationId, page = 1, limit = 50) {
    try {
      console.log(
        "AdminService: Fetching messages for conversation:",
        conversationId
      );

      const skip = (page - 1) * limit;

      const messages = await Message.find({ conversationId })
        .populate("senderId", "firstName lastName email role")
        .sort({ createdAt: 1 })
        .skip(skip)
        .limit(limit);

      console.log("AdminService: Found", messages.length, "messages");
      return { messages };
    } catch (error) {
      console.error(
        "AdminService: Error fetching conversation messages:",
        error
      );
      throw error;
    }
  }

  static async sendSupportReply(conversationId, content, customerId, adminId) {
    try {
      console.log(
        "AdminService: Sending support reply to conversation:",
        conversationId
      );

      const message = new Message({
        senderId: adminId,
        receiverId: customerId,
        content,
        type: "support",
        conversationId,
      });

      await message.save();
      await message.populate("senderId", "firstName lastName email role");

      console.log("AdminService: Support reply sent");
      return message;
    } catch (error) {
      console.error("AdminService: Error sending support reply:", error);
      throw error;
    }
  }

  static async getReviews(filters = {}) {
    try {
      console.log("AdminService: Fetching reviews with filters:", filters);

      const {
        page = 1,
        limit = 20,
        status,
        rating,
        search,
        dateFrom,
        dateTo,
      } = filters;
      const skip = (page - 1) * limit;
      let query = { isRemoved: { $ne: true } };

      // Filter by status
      if (status && status !== "all") {
        switch (status) {
          case "pinned":
            query.isPinned = true;
            break;
          case "unpinned":
            query.isPinned = false;
            break;
          case "with-response":
            query.adminResponse = { $exists: true, $ne: "" };
            break;
          case "without-response":
            query.$or = [
              { adminResponse: { $exists: false } },
              { adminResponse: "" },
            ];
            break;
        }
      }

      // Filter by rating
      if (rating && rating !== "all") {
        query.rating = parseInt(rating);
      }

      // Search in title and comment
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: "i" } },
          { comment: { $regex: search, $options: "i" } },
        ];
      }

      // Date range filter
      if (dateFrom || dateTo) {
        query.createdAt = {};
        if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
        if (dateTo) query.createdAt.$lte = new Date(dateTo);
      }

      const reviews = await Review.find(query)
        .populate("userId", "firstName lastName email")
        .populate("productId", "name image")
        .populate("orderId", "orderNumber")
        .sort({ isPinned: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const totalReviews = await Review.countDocuments(query);

      console.log("AdminService: Found", reviews.length, "reviews");
      return {
        reviews,
        totalReviews,
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalReviews / limit),
      };
    } catch (error) {
      console.error("AdminService: Error fetching reviews:", error);
      throw error;
    }
  }

  static async getReviewStats() {
    try {
      console.log("AdminService: Calculating review statistics");

      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      const totalReviews = await Review.countDocuments({
        isRemoved: { $ne: true },
      });
      const pinnedReviews = await Review.countDocuments({
        isPinned: true,
        isRemoved: { $ne: true },
      });
      const newReviewsThisMonth = await Review.countDocuments({
        isRemoved: { $ne: true },
        createdAt: { $gte: startOfMonth },
      });

      // Calculate average rating
      const ratingResult = await Review.aggregate([
        { $match: { isRemoved: { $ne: true } } },
        { $group: { _id: null, avgRating: { $avg: "$rating" } } },
      ]);

      const averageRating =
        ratingResult.length > 0
          ? Math.round(ratingResult[0].avgRating * 10) / 10
          : 0;

      // Count reviews without admin response
      const pendingResponse = await Review.countDocuments({
        isRemoved: { $ne: true },
        $or: [{ adminResponse: { $exists: false } }, { adminResponse: "" }],
      });

      const stats = {
        totalReviews,
        averageRating,
        pinnedReviews,
        pendingResponse,
        newReviewsThisMonth,
      };

      console.log("AdminService: Review stats calculated:", stats);
      return stats;
    } catch (error) {
      console.error("AdminService: Error calculating review stats:", error);
      throw error;
    }
  }

  static async bulkUpdateReviews(reviewIds, action) {
    try {
      console.log(
        "AdminService: Performing bulk action:",
        action,
        "on",
        reviewIds.length,
        "reviews"
      );

      let updateQuery = {};

      switch (action) {
        case "pin":
          updateQuery = { isPinned: true };
          break;
        case "unpin":
          updateQuery = { isPinned: false };
          break;
        case "remove":
          updateQuery = { isRemoved: true };
          break;
        default:
          throw new Error("Invalid bulk action");
      }

      const result = await Review.updateMany(
        { _id: { $in: reviewIds } },
        updateQuery
      );

      console.log(
        "AdminService: Bulk action completed, updated:",
        result.modifiedCount,
        "reviews"
      );
      return { updatedCount: result.modifiedCount };
    } catch (error) {
      console.error(
        "AdminService: Error performing bulk review action:",
        error
      );
      throw error;
    }
  }

  static async generateSalesReport(startDate, endDate, groupBy = "day") {
    try {
      console.log(
        "AdminService: Generating sales report from",
        startDate,
        "to",
        endDate
      );

      const start = new Date(startDate);
      const end = new Date(endDate);

      const orders = await Order.find({
        status: "completed",
        createdAt: { $gte: start, $lte: end },
      })
        .populate("userId", "firstName lastName email")
        .populate("productId", "name category"); // Fixed: Changed from 'items.productId' to 'productId'

      // Group by time period
      const groupedData = {};
      orders.forEach((order) => {
        let key;
        const date = new Date(order.createdAt);

        switch (groupBy) {
          case "day":
            key = date.toISOString().split("T")[0];
            break;
          case "week":
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay());
            key = weekStart.toISOString().split("T")[0];
            break;
          case "month":
            key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
              2,
              "0"
            )}`;
            break;
          default:
            key = date.toISOString().split("T")[0];
        }

        if (!groupedData[key]) {
          groupedData[key] = {
            date: key,
            orders: 0,
            revenue: 0,
            customers: new Set(),
          };
        }

        groupedData[key].orders++;
        groupedData[key].revenue += order.totalAmount;
        groupedData[key].customers.add(order.userId._id.toString());
      });

      // Convert sets to counts
      const reportData = Object.values(groupedData).map((item) => ({
        ...item,
        customers: item.customers.size,
      }));

      const totalRevenue = orders.reduce(
        (sum, order) => sum + order.totalAmount,
        0
      );
      const totalOrders = orders.length;
      const uniqueCustomers = new Set(
        orders.map((order) => order.userId._id.toString())
      ).size;

      console.log("AdminService: Sales report generated");
      return {
        summary: {
          totalRevenue,
          totalOrders,
          uniqueCustomers,
          averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
        },
        data: reportData.sort((a, b) => a.date.localeCompare(b.date)),
      };
    } catch (error) {
      console.error("AdminService: Error generating sales report:", error);
      throw error;
    }
  }

  static async generateCustomerReport(startDate, endDate) {
    try {
      console.log(
        "AdminService: Generating customer report from",
        startDate,
        "to",
        endDate
      );

      const start = new Date(startDate);
      const end = new Date(endDate);

      const customers = await User.find({
        role: "user",
        createdAt: { $gte: start, $lte: end },
      });

      const customerData = await Promise.all(
        customers.map(async (customer) => {
          const orders = await Order.find({
            userId: customer._id,
            status: "completed",
          });
          const totalSpent = orders.reduce(
            (sum, order) => sum + order.totalAmount,
            0
          );
          const totalOrders = orders.length;

          return {
            customerId: customer._id,
            name: `${customer.firstName} ${customer.lastName}`,
            email: customer.email,
            company: customer.company?.name || "N/A",
            joinDate: customer.createdAt,
            totalOrders,
            totalSpent,
            averageOrderValue: totalOrders > 0 ? totalSpent / totalOrders : 0,
          };
        })
      );

      console.log("AdminService: Customer report generated");
      return {
        summary: {
          totalCustomers: customers.length,
          totalRevenue: customerData.reduce((sum, c) => sum + c.totalSpent, 0),
          averageCustomerValue:
            customers.length > 0
              ? customerData.reduce((sum, c) => sum + c.totalSpent, 0) /
                customers.length
              : 0,
        },
        data: customerData.sort((a, b) => b.totalSpent - a.totalSpent),
      };
    } catch (error) {
      console.error("AdminService: Error generating customer report:", error);
      throw error;
    }
  }

  static async generateProductReport(startDate, endDate) {
    try {
      console.log(
        "AdminService: Generating product report from",
        startDate,
        "to",
        endDate
      );

      const start = new Date(startDate);
      const end = new Date(endDate);

      const orders = await Order.find({
        status: "completed",
        createdAt: { $gte: start, $lte: end },
      }).populate("productId", "name category price"); // Fixed: Changed from 'items.productId' to 'productId'

      const productData = {};

      orders.forEach((order) => {
        const productId = order.productId._id.toString();

        if (!productData[productId]) {
          productData[productId] = {
            productId,
            name: order.productId.name,
            category: order.productId.category,
            unitsSold: 0,
            revenue: 0,
            orders: new Set(),
          };
        }

        productData[productId].unitsSold += order.quantity;
        productData[productId].revenue += order.quantity * order.unitPrice;
        productData[productId].orders.add(order._id.toString());
      });

      const reportData = Object.values(productData).map((item) => ({
        ...item,
        orders: item.orders.size,
        averageOrderQuantity:
          item.orders.size > 0 ? item.unitsSold / item.orders.size : 0,
      }));

      console.log("AdminService: Product report generated");
      return {
        summary: {
          totalProducts: reportData.length,
          totalUnitsSold: reportData.reduce((sum, p) => sum + p.unitsSold, 0),
          totalRevenue: reportData.reduce((sum, p) => sum + p.revenue, 0),
        },
        data: reportData.sort((a, b) => b.revenue - a.revenue),
      };
    } catch (error) {
      console.error("AdminService: Error generating product report:", error);
      throw error;
    }
  }

  static async exportReport(reportType, startDate, endDate, format = "csv") {
    try {
      console.log(
        "AdminService: Exporting report:",
        reportType,
        "format:",
        format
      );

      let reportData;

      switch (reportType) {
        case "sales":
          reportData = await this.generateSalesReport(startDate, endDate);
          break;
        case "customers":
          reportData = await this.generateCustomerReport(startDate, endDate);
          break;
        case "products":
          reportData = await this.generateProductReport(startDate, endDate);
          break;
        default:
          throw new Error("Invalid report type");
      }

      if (format === "csv") {
        // Convert to CSV format
        const headers = Object.keys(reportData.data[0] || {});
        const csvRows = [
          headers.join(","),
          ...reportData.data.map((row) =>
            headers
              .map((header) => {
                const value = row[header];
                return typeof value === "string" && value.includes(",")
                  ? `"${value}"`
                  : value;
              })
              .join(",")
          ),
        ];

        console.log("AdminService: Report exported as CSV");
        return csvRows.join("\n");
      }

      console.log("AdminService: Report exported as JSON");
      return reportData;
    } catch (error) {
      console.error("AdminService: Error exporting report:", error);
      throw error;
    }
  }

  static async getReviewsByProducts(filters = {}) {
    try {
      console.log(
        "AdminService: Fetching reviews grouped by products with filters:",
        filters
      );

      const {
        page = 1,
        limit = 10,
        status,
        rating,
        search,
        dateFrom,
        dateTo,
      } = filters;

      // Convert page and limit to numbers to ensure they're not strings
      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 10;
      const skip = (pageNum - 1) * limitNum;

      console.log(
        "AdminService: Converted pagination params - page:",
        pageNum,
        "limit:",
        limitNum,
        "skip:",
        skip
      );

      let matchQuery = { isRemoved: { $ne: true } };

      // Apply filters to the match query
      if (status && status !== "all") {
        switch (status) {
          case "pinned":
            matchQuery.isPinned = true;
            break;
          case "unpinned":
            matchQuery.isPinned = false;
            break;
          case "with-response":
            matchQuery.adminResponse = { $exists: true, $ne: "" };
            break;
          case "without-response":
            matchQuery.$or = [
              { adminResponse: { $exists: false } },
              { adminResponse: "" },
            ];
            break;
        }
      }

      if (rating && rating !== "all") {
        matchQuery.rating = parseInt(rating);
      }

      if (dateFrom || dateTo) {
        matchQuery.createdAt = {};
        if (dateFrom) matchQuery.createdAt.$gte = new Date(dateFrom);
        if (dateTo) matchQuery.createdAt.$lte = new Date(dateTo);
      }

      const pipeline = [
        { $match: matchQuery },
        {
          $lookup: {
            from: "products",
            localField: "productId",
            foreignField: "_id",
            as: "product",
          },
        },
        {
          $lookup: {
            from: "users",
            localField: "userId",
            foreignField: "_id",
            as: "user",
          },
        },
        {
          $lookup: {
            from: "orders",
            localField: "orderId",
            foreignField: "_id",
            as: "order",
          },
        },
        {
          $unwind: "$product",
        },
        {
          $unwind: "$user",
        },
        {
          $addFields: {
            order: { $arrayElemAt: ["$order", 0] },
          },
        },
      ];

      // Add search filter if provided
      if (search) {
        pipeline.push({
          $match: {
            $or: [
              { "product.name": { $regex: search, $options: "i" } },
              { title: { $regex: search, $options: "i" } },
              { comment: { $regex: search, $options: "i" } },
            ],
          },
        });
      }

      // Group by product
      pipeline.push({
        $group: {
          _id: "$productId",
          product: { $first: "$product" },
          reviews: {
            $push: {
              _id: "$_id",
              userId: {
                _id: "$user._id",
                firstName: "$user.firstName",
                lastName: "$user.lastName",
                email: "$user.email",
              },
              orderId: "$order",
              rating: "$rating",
              title: "$title",
              comment: "$comment",
              isHelpful: "$isHelpful",
              isPinned: "$isPinned",
              adminResponse: "$adminResponse",
              adminResponseDate: "$adminResponseDate",
              createdAt: "$createdAt",
            },
          },
          totalReviews: { $sum: 1 },
          averageRating: { $avg: "$rating" },
          pinnedCount: {
            $sum: { $cond: [{ $eq: ["$isPinned", true] }, 1, 0] },
          },
          withoutResponseCount: {
            $sum: {
              $cond: [
                {
                  $or: [
                    { $eq: ["$adminResponse", ""] },
                    { $eq: ["$adminResponse", null] },
                    { $not: ["$adminResponse"] },
                  ],
                },
                1,
                0,
              ],
            },
          },
        },
      });

      // Sort by product name
      pipeline.push({
        $sort: { "product.name": 1 },
      });

      // Add pagination - use the converted numbers
      pipeline.push({ $skip: skip });
      pipeline.push({ $limit: limitNum }); // Use limitNum instead of limit

      console.log(
        "AdminService: About to execute aggregation pipeline with limit:",
        limitNum
      );
      const productReviews = await Review.aggregate(pipeline);

      // Get total count for pagination
      const countPipeline = [
        { $match: matchQuery },
        {
          $lookup: {
            from: "products",
            localField: "productId",
            foreignField: "_id",
            as: "product",
          },
        },
        { $unwind: "$product" },
      ];

      if (search) {
        countPipeline.push({
          $match: {
            $or: [
              { "product.name": { $regex: search, $options: "i" } },
              { title: { $regex: search, $options: "i" } },
              { comment: { $regex: search, $options: "i" } },
            ],
          },
        });
      }

      countPipeline.push({
        $group: { _id: "$productId" },
      });

      const totalProducts = await Review.aggregate(countPipeline);

      console.log(
        "AdminService: Found reviews for",
        productReviews.length,
        "products"
      );
      return {
        productReviews,
        totalProducts: totalProducts.length,
        currentPage: pageNum, // Use pageNum instead of parseInt(page)
        totalPages: Math.ceil(totalProducts.length / limitNum), // Use limitNum instead of limit
      };
    } catch (error) {
      console.error("AdminService: Error fetching reviews by products:", error);
      throw error;
    }
  }
}

module.exports = AdminService;
