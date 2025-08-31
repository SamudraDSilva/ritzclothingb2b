const express = require('express');
const { requireAdmin } = require('./middleware/auth.js');
const AdminService = require('../services/adminService');

const router = express.Router();

// Dashboard stats
router.get('/dashboard/stats', requireAdmin, async (req, res) => {
  try {
    console.log('Admin: Fetching dashboard stats');
    const stats = await AdminService.getDashboardStats();
    
    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Pending items
router.get('/pending-items', requireAdmin, async (req, res) => {
  try {
    console.log('Admin: Fetching pending items');
    const pendingItems = await AdminService.getPendingItems();
    
    res.json({
      success: true,
      data: pendingItems
    });
  } catch (error) {
    console.error('Error fetching pending items:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Customer management
router.get('/customers', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    console.log('Admin: Fetching customers with params:', { page, limit, search });
    
    const result = await AdminService.getCustomers(
      parseInt(page),
      parseInt(limit),
      search
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/customers/:customerId', requireAdmin, async (req, res) => {
  try {
    const { customerId } = req.params;
    console.log('Admin: Fetching customer details for:', customerId);
    
    const customerDetails = await AdminService.getCustomerDetails(customerId);
    
    res.json({
      success: true,
      data: customerDetails
    });
  } catch (error) {
    console.error('Error fetching customer details:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Quote management
router.get('/quotes', requireAdmin, async (req, res) => {
  try {
    const { status = '', page = 1, limit = 50 } = req.query;
    console.log('Admin: Fetching quotes with params:', { status, page, limit });
    
    const result = await AdminService.getQuotes(
      status,
      parseInt(page),
      parseInt(limit)
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching quotes:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/quotes/:quoteId', requireAdmin, async (req, res) => {
  try {
    const { quoteId } = req.params;
    console.log('Admin: Fetching quote details for:', quoteId);
    
    const quote = await AdminService.getQuoteDetails(quoteId);
    
    res.json({
      success: true,
      data: { quote }
    });
  } catch (error) {
    console.error('Error fetching quote details:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.patch('/quotes/:quoteId/status', requireAdmin, async (req, res) => {
  try {
    const { quoteId } = req.params;
    const { status, notes = '' } = req.body;
    console.log('Admin: Updating quote status:', quoteId, 'to:', status);
    
    const quote = await AdminService.updateQuoteStatus(quoteId, status, notes);
    
    res.json({
      success: true,
      message: 'Quote status updated successfully',
      data: { quote }
    });
  } catch (error) {
    console.error('Error updating quote status:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Order management
router.get('/orders', requireAdmin, async (req, res) => {
  try {
    const filters = req.query;
    console.log('Admin: Fetching orders with filters:', filters);
    
    const result = await AdminService.getOrders(filters);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.patch('/orders/:orderId/status', requireAdmin, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, notes = '' } = req.body;
    console.log('Admin: Updating order status:', orderId, 'to:', status);
    
    const order = await AdminService.updateOrderStatus(orderId, status, notes);
    
    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: { order }
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Support management
router.get('/support/conversations', requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    console.log('Admin: Fetching support conversations');
    
    const result = await AdminService.getSupportConversations(
      parseInt(page),
      parseInt(limit)
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching support conversations:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/support/conversations/:conversationId/messages', requireAdmin, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    console.log('Admin: Fetching conversation messages for:', conversationId);
    
    const result = await AdminService.getConversationMessages(
      conversationId,
      parseInt(page),
      parseInt(limit)
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching conversation messages:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post('/support/reply', requireAdmin, async (req, res) => {
  try {
    const { conversationId, content, customerId } = req.body;
    console.log('Admin: Sending support reply to conversation:', conversationId);
    
    const message = await AdminService.sendSupportReply(
      conversationId,
      content,
      customerId,
      req.user._id
    );
    
    res.json({
      success: true,
      message: 'Reply sent successfully',
      data: { message }
    });
  } catch (error) {
    console.error('Error sending support reply:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Review management
router.get('/reviews', requireAdmin, async (req, res) => {
  try {
    const filters = req.query;
    console.log('Admin: Fetching reviews with filters:', filters);
    
    const result = await AdminService.getReviews(filters);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.get('/reviews/stats', requireAdmin, async (req, res) => {
  try {
    console.log('Admin: Fetching review statistics');
    const stats = await AdminService.getReviewStats();
    
    res.json({
      success: true,
      data: { stats }
    });
  } catch (error) {
    console.error('Error fetching review stats:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.patch('/reviews/bulk', requireAdmin, async (req, res) => {
  try {
    const { reviewIds, action } = req.body;
    console.log('Admin: Performing bulk review action:', action, 'on', reviewIds.length, 'reviews');
    
    const result = await AdminService.bulkUpdateReviews(reviewIds, action);
    
    res.json({
      success: true,
      message: `Bulk ${action} completed successfully`,
      data: { updatedCount: result.updatedCount }
    });
  } catch (error) {
    console.error('Error performing bulk review action:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Report generation
router.post('/reports/sales', requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.body;
    console.log('Admin: Generating sales report from', startDate, 'to', endDate);
    
    const report = await AdminService.generateSalesReport(startDate, endDate, groupBy);
    
    res.json({
      success: true,
      data: { report }
    });
  } catch (error) {
    console.error('Error generating sales report:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post('/reports/customers', requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate } = req.body;
    console.log('Admin: Generating customer report from', startDate, 'to', endDate);
    
    const report = await AdminService.generateCustomerReport(startDate, endDate);
    
    res.json({
      success: true,
      data: { report }
    });
  } catch (error) {
    console.error('Error generating customer report:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post('/reports/products', requireAdmin, async (req, res) => {
  try {
    const { startDate, endDate } = req.body;
    console.log('Admin: Generating product report from', startDate, 'to', endDate);
    
    const report = await AdminService.generateProductReport(startDate, endDate);
    
    res.json({
      success: true,
      data: { report }
    });
  } catch (error) {
    console.error('Error generating product report:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

router.post('/reports/export', requireAdmin, async (req, res) => {
  try {
    const { reportType, startDate, endDate, format = 'csv' } = req.body;
    console.log('Admin: Exporting report:', reportType, 'format:', format);
    
    const result = await AdminService.exportReport(reportType, startDate, endDate, format);
    
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${reportType}-report.csv"`);
      res.send(result);
    } else {
      res.json({
        success: true,
        data: { report: result }
      });
    }
  } catch (error) {
    console.error('Error exporting report:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Add new route for getting reviews by products
router.get('/reviews/by-products', requireAdmin, async (req, res) => {
  try {
    const filters = req.query;
    console.log('Admin: Fetching reviews by products with filters:', filters);

    const result = await AdminService.getReviewsByProducts(filters);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching reviews by products:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;