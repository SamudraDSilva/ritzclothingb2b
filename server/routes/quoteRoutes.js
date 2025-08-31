console.log('QUOTE ROUTES: Starting to load quoteRoutes.js');

const express = require('express');
const { authenticateToken } = require('./middleware/auth');
const QuoteService = require('../services/quoteService');

const router = express.Router();

// Request a quote
router.post('/request', authenticateToken, async (req, res) => {
  try {
    const { productId, quantity, color, size, customization, specialRequirements } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and quantity are required'
      });
    }

    const quote = await QuoteService.createQuote(req.user._id, {
      productId,
      quantity,
      color,
      size,
      customization: customization || {},
      specialRequirements: specialRequirements || ''
    });

    res.status(201).json({
      success: true,
      message: 'Quote request submitted successfully',
      data: { quote }
    });
  } catch (error) {
    console.error('Error creating quote:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create quote',
      error: error.message
    });
  }
});

// Get user's quotes
router.get('/user', authenticateToken, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const result = await QuoteService.getUserQuotes(req.user._id, { page, limit });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching user quotes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quotes',
      error: error.message
    });
  }
});

// Get specific quote
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const quote = await QuoteService.getQuoteById(req.params.id, req.user._id);

    if (!quote) {
      return res.status(404).json({
        success: false,
        message: 'Quote not found'
      });
    }

    res.json({
      success: true,
      data: { quote }
    });
  } catch (error) {
    console.error('Error fetching quote:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quote',
      error: error.message
    });
  }
});

// Update quote status (admin only)
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const { status, adminNotes, unitPrice } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const quote = await QuoteService.updateQuoteStatus(req.params.id, {
      status,
      adminNotes,
      unitPrice
    });

    res.json({
      success: true,
      message: 'Quote status updated successfully',
      data: { quote }
    });
  } catch (error) {
    console.error('Error updating quote status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update quote status',
      error: error.message
    });
  }
});

// Get all quotes (admin only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;

    const result = await QuoteService.getAllQuotes({ page, limit, status });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error fetching all quotes:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch quotes',
      error: error.message
    });
  }
});

module.exports = router;