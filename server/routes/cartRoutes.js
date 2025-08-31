console.log('CART ROUTES: Starting to load cartRoutes.js');

const express = require('express');
const { authenticateToken } = require('./middleware/auth');
console.log('CART ROUTES: Auth middleware imported:', authenticateToken);
console.log('CART ROUTES: authenticateToken type:', typeof authenticateToken);

const CartService = require('../services/cartService');
console.log('CART ROUTES: CartService imported:', typeof CartService);

const router = express.Router();
console.log('CART ROUTES: Router created');

console.log('CART ROUTES: About to define routes');

// Get user's cart
router.get('/', authenticateToken, async (req, res) => {
  try {
    const cart = await CartService.getCart(req.user._id);
    res.json({
      success: true,
      data: { cart }
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch cart',
      error: error.message
    });
  }
});

console.log('CART ROUTES: GET / route defined');

// Add item to cart
router.post('/add', authenticateToken, async (req, res) => {
  try {
    const { productId, quantity, customization } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({
        success: false,
        message: 'Product ID and quantity are required'
      });
    }

    const cartItem = await CartService.addToCart(req.user._id, {
      productId,
      quantity,
      customization: customization || {}
    });

    res.json({
      success: true,
      message: 'Item added to cart',
      data: { cartItem }
    });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add item to cart',
      error: error.message
    });
  }
});

console.log('CART ROUTES: POST /add route defined');

console.log('CART ROUTES: About to export router');
module.exports = router;
console.log('CART ROUTES: Router exported successfully');