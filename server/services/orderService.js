const Order = require('../models/Order');
const Product = require('../models/Product');

class OrderService {
  static async createOrder(userId, orderData) {
    try {
      const { items, shippingAddress, notes } = orderData;

      // Calculate total amount
      let totalAmount = 0;
      const processedItems = [];

      for (const item of items) {
        const product = await Product.findById(item.productId);
        if (!product) {
          throw new Error(`Product not found: ${item.productId}`);
        }

        const itemTotal = item.quantity * item.unitPrice;
        totalAmount += itemTotal;

        processedItems.push({
          productId: item.productId,
          productName: product.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          customization: item.customization || {}
        });
      }

      const order = new Order({
        userId,
        items: processedItems,
        totalAmount,
        shippingAddress,
        notes,
        status: 'pending',
        timeline: [{
          status: 'pending',
          date: new Date(),
          notes: 'Order placed'
        }]
      });

      await order.save();
      await order.populate('userId', 'firstName lastName email companyName');
      
      return order;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  }

  static async getUserOrders(userId, options = {}) {
    try {
      const { page = 1, limit = 10, status } = options;
      const skip = (page - 1) * limit;

      const filter = { userId };
      if (status) {
        filter.status = status;
      }

      const orders = await Order.find(filter)
        .populate('userId', 'firstName lastName email companyName')
        .populate('items.productId', 'name image')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Order.countDocuments(filter);

      return {
        orders,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error fetching user orders:', error);
      throw error;
    }
  }

  static async getOrderById(orderId, userId = null) {
    try {
      const filter = { _id: orderId };
      if (userId) {
        filter.userId = userId;
      }

      const order = await Order.findOne(filter)
        .populate('userId', 'firstName lastName email companyName')
        .populate('items.productId', 'name image price');

      return order;
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    }
  }

  static async updateOrderStatus(orderId, updateData) {
    try {
      const { status, notes } = updateData;

      const order = await Order.findById(orderId);
      if (!order) {
        throw new Error('Order not found');
      }

      order.status = status;
      order.timeline.push({
        status,
        date: new Date(),
        notes: notes || ''
      });

      await order.save();
      await order.populate('userId', 'firstName lastName email companyName');
      
      return order;
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  static async getAllOrders(options = {}) {
    try {
      const { page = 1, limit = 10, status } = options;
      const skip = (page - 1) * limit;

      const filter = {};
      if (status) {
        filter.status = status;
      }

      const orders = await Order.find(filter)
        .populate('userId', 'firstName lastName email companyName')
        .populate('items.productId', 'name image')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Order.countDocuments(filter);

      return {
        orders,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      };
    } catch (error) {
      console.error('Error fetching all orders:', error);
      throw error;
    }
  }
}

module.exports = OrderService;