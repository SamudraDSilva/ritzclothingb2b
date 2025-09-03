const Order = require('../models/Order');
const Product = require('../models/Product');

class OrderService {
  async createOrder(userId, orderData) {
    try {
      console.log(`=== ORDER SERVICE CREATE ORDER START ===`);
      console.log(`Creating order for user ${userId}:`, orderData);

      // Validate product exists
      const product = await Product.findById(orderData.productId);
      if (!product) {
        throw new Error('Product not found');
      }

      console.log('Product found:', { id: product._id, name: product.name, price: product.price });

      // Generate order number manually
      const count = await Order.countDocuments();
      const year = new Date().getFullYear();
      const orderNumber = `ORD-${year}-${String(count + 1).padStart(3, '0')}`;
      
      // Calculate total amount manually
      const unitPrice = orderData.unitPrice || product.price;
      const totalAmount = unitPrice * orderData.quantity;

      console.log('Generated orderNumber:', orderNumber);
      console.log('Calculated totalAmount:', totalAmount);

      // Create order with product information and calculated values
      const orderDoc = {
        userId,
        productId: orderData.productId,
        productName: product.name,
        productImage: product.image,
        quantity: orderData.quantity,
        unitPrice: unitPrice,
        totalAmount: totalAmount,
        orderNumber: orderNumber,
        customization: orderData.customization || {},
        timeline: [{
          status: 'Order Placed',
          date: new Date(),
          description: 'Your order has been successfully placed'
        }]
      };

      console.log('Order document to be created:', JSON.stringify(orderDoc, null, 2));

      console.log('=== CREATING NEW ORDER INSTANCE ===');
      const order = new Order(orderDoc);
      console.log('Order instance created successfully');
      console.log('Order instance properties:', {
        orderNumber: order.orderNumber,
        totalAmount: order.totalAmount,
        unitPrice: order.unitPrice,
        quantity: order.quantity,
        isNew: order.isNew,
        isModified: order.isModified()
      });

      console.log('=== ABOUT TO CALL order.save() ===');
      const savedOrder = await order.save();
      console.log('=== ORDER SAVED SUCCESSFULLY ===');
      console.log(`Order saved successfully: ${savedOrder.orderNumber}`);
      console.log('Saved order details:', {
        id: savedOrder._id,
        orderNumber: savedOrder.orderNumber,
        totalAmount: savedOrder.totalAmount
      });

      return await this.getOrderById(savedOrder._id, userId);
    } catch (error) {
      console.error('=== ORDER SERVICE ERROR ===');
      console.error('Error creating order:', error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
      throw error;
    }
  }

  async getOrdersByUserId(userId, filters = {}) {
    try {
      console.log(`Fetching orders for user ${userId} with filters:`, filters);

      const query = { userId };

      // Fix: Access the status directly from filters, not as a nested object
      if (filters.status && filters.status !== 'all' && filters.status !== '') {
        query.status = filters.status;
      }

      console.log('Final query object:', query);

      const orders = await Order.find(query)
        .populate('productId', 'name image')
        .sort({ createdAt: -1 });

      console.log(`Found ${orders.length} orders for user ${userId}`);
      return orders;
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  }

  async getOrderById(orderId, userId) {
    try {
      console.log(`Fetching order ${orderId} for user ${userId}`);

      const order = await Order.findOne({ _id: orderId, userId })
        .populate('productId', 'name image category material');

      if (!order) {
        throw new Error('Order not found');
      }

      console.log(`Order found: ${order.orderNumber}`);
      return order;
    } catch (error) {
      console.error('Error fetching order:', error);
      throw error;
    }
  }

  async updateOrderStatus(orderId, userId, status, description) {
    try {
      console.log(`Updating order ${orderId} status to ${status} for user ${userId}`);

      const order = await Order.findOne({ _id: orderId, userId });
      if (!order) {
        throw new Error('Order not found');
      }

      // Update status and progress based on status
      order.status = status;
      
      // Set progress based on status
      switch (status) {
        case 'pending':
          order.progress = 0;
          break;
        case 'processing':
          order.progress = 50;
          break;
        case 'completed':
          order.progress = 100;
          break;
        case 'cancelled':
          order.progress = 0;
          break;
        default:
          order.progress = order.progress || 0;
      }

      // Add timeline entry
      order.timeline.push({
        status: status.charAt(0).toUpperCase() + status.slice(1),
        date: new Date(),
        description: description || `Order status updated to ${status}`
      });

      const updatedOrder = await order.save();
      console.log(`Order ${orderId} status updated successfully`);

      return updatedOrder;
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  async getRecentOrders(userId, limit = 5) {
    try {
      console.log(`Fetching recent orders for user ${userId}, limit: ${limit}`);

      const orders = await Order.find({ userId })
        .populate('productId', 'name image')
        .sort({ createdAt: -1 })
        .limit(limit);

      console.log(`Found ${orders.length} recent orders for user ${userId}`);
      return orders;
    } catch (error) {
      console.error('Error fetching recent orders:', error);
      throw error;
    }
  }
}

module.exports = new OrderService();