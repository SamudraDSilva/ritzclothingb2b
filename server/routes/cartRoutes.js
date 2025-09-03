const express = require("express");
const CartService = require("../services/cartService.js");
const { requireUser } = require("./middleware/auth.js");

const router = express.Router();

// Add product to cart
router.post("/", requireUser, async (req, res) => {
  try {
    const { productId, quantity = 1, customization = {}, unitPrice } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    console.log(`Adding product ${productId} to cart for user ${req.user._id}`);

    const cartItem = await CartService.addToCart(
      req.user._id,
      productId,
      quantity,
      customization,
      unitPrice
    );

    res.status(200).json({
      success: true,
      message: "Product added to cart",
      data: { item: cartItem },
    });
  } catch (error) {
    console.error(`Error adding to cart: ${error.message}`);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get user's cart
router.get("/", requireUser, async (req, res) => {
  try {
    console.log(`Fetching cart for user ${req.user._id}`);

    const items = await CartService.getCart(req.user._id);

    res.status(200).json({
      success: true,
      data: { items },
    });
  } catch (error) {
    console.error(`Error fetching cart: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Update cart item
router.put("/:itemId", requireUser, async (req, res) => {
  try {
    const { itemId } = req.params;
    const updates = req.body;

    console.log(`Updating cart item ${itemId} for user ${req.user._id}`);

    const updatedItem = await CartService.updateItem(
      req.user._id,
      itemId,
      updates.quantity
    );

    res.status(200).json({
      success: true,
      message: "Cart item updated successfully",
      data: { item: updatedItem },
    });
  } catch (error) {
    console.error(`Error updating cart item: ${error.message}`);

    if (error.message === "Cart item not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Remove product from cart
router.delete("/:itemId", requireUser, async (req, res) => {
  try {
    const { itemId } = req.params;

    console.log(`Removing item ${itemId} from cart for user ${req.user._id}`);

    await CartService.removeItem(req.user._id, itemId);

    res.status(200).json({
      success: true,
      message: "Product removed from cart",
    });
  } catch (error) {
    console.error(`Error removing from cart: ${error.message}`);

    if (error.message === "Cart item not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Clear entire cart
router.delete("/", requireUser, async (req, res) => {
  try {
    console.log(`Clearing cart for user ${req.user._id}`);

    await CartService.clearCart(req.user._id);

    res.status(200).json({
      success: true,
      message: `Cart cleared successfully`,
    });
  } catch (error) {
    console.error(`Error clearing cart: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Get cart summary (totals, shipping, etc.)
router.get("/summary", requireUser, async (req, res) => {
  try {
    console.log(`Fetching cart summary for user ${req.user._id}`);

    const summary = await CartService.getCartSummary(req.user._id);

    res.status(200).json({
      success: true,
      data: { summary },
    });
  } catch (error) {
    console.error(`Error fetching cart summary: ${error.message}`);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
