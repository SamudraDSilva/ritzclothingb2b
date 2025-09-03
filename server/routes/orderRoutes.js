const express = require('express');
const { requireUser } = require('./middleware/auth.js');
const orderService = require('../services/orderService');
const Order = require('../models/Order');

const router = express.Router();

// Create a new order
router.post('/', requireUser, async (req, res) => {
  try {
    console.log(`Creating order for user ${req.user._id}:`, req.body);

    const order = await orderService.createOrder(req.user._id, req.body);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    console.error(`Error creating order: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get recent orders for dashboard
router.get('/recent', requireUser, async (req, res) => {
  try {
    console.log(`Fetching recent orders for user ${req.user._id}`);

    const limit = parseInt(req.query.limit) || 5;
    const orders = await orderService.getRecentOrders(req.user._id, limit);

    console.log(`Found ${orders.length} recent orders for user ${req.user._id}`);

    res.status(200).json({
      success: true,
      orders
    });
  } catch (error) {
    console.error(`Error fetching recent orders: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get user's orders with pagination
router.get('/user', requireUser, async (req, res) => {
  try {
    const { page = 1, limit = 50, status } = req.query;

    console.log(`Fetching orders for user ${req.user._id} with page: ${page}, limit: ${limit}, status: ${status}`);

    const query = { userId: req.user._id };
    if (status && status !== 'all' && status !== '') {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Fix the populate path - remove the populate since it's causing the error
    // We'll get the raw productId values and let the frontend handle product details
    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalOrders = await Order.countDocuments(query);

    console.log(`Found ${orders.length} orders for user ${req.user._id}`);

    res.status(200).json({
      success: true,
      data: {
        orders,
        totalOrders,
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalOrders / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders'
    });
  }
});

// Get user order history with optional status filter
router.get('/', requireUser, async (req, res) => {
  try {
    console.log('=== ORDER ROUTE GET START ===');
    console.log(`Fetching orders for user ${req.user._id}`);
    console.log('req.query:', JSON.stringify(req.query));
    console.log('req.query.status:', req.query.status);
    console.log('req.query.status type:', typeof req.query.status);

    const filters = {};

    // Handle both string and object cases for status
    let statusValue = req.query.status;

    // If status is an object with a nested status property, extract it
    if (typeof statusValue === 'object' && statusValue !== null && statusValue.status !== undefined) {
      statusValue = statusValue.status;
    }

    console.log('Extracted statusValue:', statusValue);
    console.log('statusValue type:', typeof statusValue);

    // Only add status to filters if it exists and is not empty
    if (statusValue && statusValue !== 'all' && statusValue !== '') {
      filters.status = statusValue;
    }

    console.log('Final filters object:', JSON.stringify(filters));
    console.log('About to call orderService.getOrdersByUserId with filters:', filters);

    const orders = await orderService.getOrdersByUserId(req.user._id, filters);

    res.status(200).json({
      success: true,
      orders
    });
  } catch (error) {
    console.error(`Error fetching orders: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get specific order details
router.get('/:id', requireUser, async (req, res) => {
  try {
    console.log(`Fetching order ${req.params.id} for user ${req.user._id}`);

    const order = await orderService.getOrderById(req.params.id, req.user._id);

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error(`Error fetching order: ${error.message}`);
    res.status(404).json({
      success: false,
      message: error.message
    });
  }
});

// Update order status
router.patch('/:id/status', requireUser, async (req, res) => {
  try {
    console.log(`Updating order ${req.params.id} status for user ${req.user._id}:`, req.body);

    const { status, description } = req.body;
    const order = await orderService.updateOrderStatus(req.params.id, req.user._id, status, description);

    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    console.error(`Error updating order status: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;