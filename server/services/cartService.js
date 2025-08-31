const Cart = require('../models/Cart');
const Product = require('../models/Product');

class CartService {
  static async getCart(userId) {
    try {
      const cartItems = await Cart.find({ userId })
        .populate('productId', 'name image price minOrder colors sizes')
        .sort({ createdAt: -1 });

      return cartItems;
    } catch (error) {
      console.error('Error fetching cart:', error);
      throw error;
    }
  }

  static async addToCart(userId, itemData) {
    try {
      const { productId, quantity, customization } = itemData;

      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      // Check if item already exists in cart with same customization
      const existingItem = await Cart.findOne({
        userId,
        productId,
        'customization.color': customization.color,
        'customization.size': customization.size
      });

      if (existingItem) {
        existingItem.quantity += quantity;
        await existingItem.save();
        await existingItem.populate('productId', 'name image price minOrder colors sizes');
        return existingItem;
      } else {
        const cartItem = new Cart({
          userId,
          productId,
          quantity,
          customization: customization || {}
        });

        await cartItem.save();
        await cartItem.populate('productId', 'name image price minOrder colors sizes');
        return cartItem;
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  }

  static async updateCartItem(userId, itemId, updateData) {
    try {
      const { quantity, customization } = updateData;

      const cartItem = await Cart.findOne({ _id: itemId, userId });
      if (!cartItem) {
        throw new Error('Cart item not found');
      }

      if (quantity !== undefined) cartItem.quantity = quantity;
      if (customization !== undefined) cartItem.customization = customization;

      await cartItem.save();
      await cartItem.populate('productId', 'name image price minOrder colors sizes');
      
      return cartItem;
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    }
  }

  static async removeFromCart(userId, itemId) {
    try {
      const result = await Cart.findOneAndDelete({ _id: itemId, userId });
      if (!result) {
        throw new Error('Cart item not found');
      }
      return result;
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  }

  static async clearCart(userId) {
    try {
      await Cart.deleteMany({ userId });
      return true;
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  }

  static async getCartSummary(userId) {
    try {
      const cartItems = await Cart.find({ userId })
        .populate('productId', 'name image price');

      const itemCount = cartItems.length;
      const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);
      const totalAmount = cartItems.reduce((sum, item) => {
        return sum + (item.quantity * item.productId.price);
      }, 0);

      return {
        itemCount,
        totalQuantity,
        totalAmount,
        items: cartItems
      };
    } catch (error) {
      console.error('Error fetching cart summary:', error);
      throw error;
    }
  }
}

module.exports = CartService;