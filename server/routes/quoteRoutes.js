const express = require('express');
const QuoteService = require('../services/quoteService');
const { requireUser } = require('./middleware/auth');

const router = express.Router();

// Submit a new quote request
router.post('/request', requireUser, async (req, res) => {
  try {
    console.log('Quote request received from user', req.user._id + ':', req.body);

    const { productId, quantity, customization, message, hasLogo, logoPosition, logoSize, customRequirements } = req.body;

    // Validate required fields
    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and quantity are required'
      });
    }

    // Prepare quote data
    const quoteData = {
      productId,
      quantity,
      customization,
      message,
      hasLogo,
      logoPosition,
      logoSize,
      customRequirements
    };

    console.log('Prepared quote data:', quoteData);

    const quote = await QuoteService.createQuote(req.user._id, quoteData);

    res.status(201).json({
      success: true,
      message: 'Quote request submitted successfully',
      data: { quote }
    });

  } catch (error) {
    console.error('Error creating quote:', error.message, error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create quote'
    });
  }
});

// Get user's quotes
router.get('/my-quotes', requireUser, async (req, res) => {
  try {
    const { status, productId } = req.query;
    const filters = {};

    if (status) filters.status = status;
    if (productId) filters.productId = productId;

    const quotes = await QuoteService.getUserQuotes(req.user._id, filters);

    res.status(200).json({
      success: true,
      data: { quotes }
    });

  } catch (error) {
    console.error('Error fetching quotes:', error.message);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch quotes'
    });
  }
});

// Get a specific quote
router.get('/:quoteId', requireUser, async (req, res) => {
  try {
    const { quoteId } = req.params;
    const quote = await QuoteService.getQuoteById(quoteId);

    // Check if user owns this quote or is admin
    if (quote.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.status(200).json({
      success: true,
      data: { quote }
    });

  } catch (error) {
    console.error('Error fetching quote:', error.message);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch quote'
    });
  }
});

// Update quote status (admin only)
router.patch('/:quoteId/status', requireUser, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required'
      });
    }

    const { quoteId } = req.params;
    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const quote = await QuoteService.updateQuoteStatus(quoteId, status, notes);

    res.status(200).json({
      success: true,
      message: 'Quote status updated successfully',
      data: { quote }
    });

  } catch (error) {
    console.error('Error updating quote status:', error.message);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update quote status'
    });
  }
});

module.exports = router;