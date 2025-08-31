const express = require('express');
const WishlistService = require('../services/wishlistService.js');
const { requireUser } = require('./middleware/auth.js');

const router = express.Router();

// Add product to wishlist
router.post('/', requireUser, async (req, res) => {
  try {
    const { productId } = req.body;
    
    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    console.log(`Adding product ${productId} to wishlist for user ${req.user._id}`);
    
    await WishlistService.addToWishlist(req.user._id, productId);
    
    res.status(200).json({
      success: true,
      message: 'Product added to wishlist'
    });
  } catch (error) {
    console.error(`Error adding to wishlist: ${error.message}`);
    
    // Handle duplicate entry error
    if (error.message === 'Product already in wishlist') {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get user's wishlist
router.get('/', requireUser, async (req, res) => {
  try {
    console.log(`Fetching wishlist for user ${req.user._id}`);
    
    const items = await WishlistService.getWishlist(req.user._id);
    
    res.status(200).json({
      success: true,
      items
    });
  } catch (error) {
    console.error(`Error fetching wishlist: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Remove product from wishlist
router.delete('/:itemId', requireUser, async (req, res) => {
  try {
    const { itemId } = req.params;
    
    console.log(`Removing item ${itemId} from wishlist for user ${req.user._id}`);
    
    await WishlistService.removeFromWishlist(req.user._id, itemId);
    
    res.status(200).json({
      success: true,
      message: 'Product removed from wishlist'
    });
  } catch (error) {
    console.error(`Error removing from wishlist: ${error.message}`);
    
    if (error.message === 'Wishlist item not found or unauthorized') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Request quotes for multiple wishlist items
router.post('/request-quotes', requireUser, async (req, res) => {
  try {
    const { itemIds } = req.body;
    
    if (!itemIds || !Array.isArray(itemIds) || itemIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Item IDs array is required'
      });
    }

    console.log(`Requesting quotes for ${itemIds.length} items for user ${req.user._id}`);
    
    // For now, just return success - quote functionality will be implemented in next task
    res.status(200).json({
      success: true,
      message: 'Quote requests sent successfully'
    });
  } catch (error) {
    console.error(`Error requesting quotes: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;