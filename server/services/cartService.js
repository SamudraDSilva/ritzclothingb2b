const Cart = require("../models/Cart");
const Product = require("../models/Product");

class CartService {
  static async getCart(userId) {
    try {
      console.log(`CartService: Fetching cart for user ${userId}`);

      const cartItems = await Cart.find({ userId });
      console.log(`CartService: Found ${cartItems.length} raw cart items`);

      const validCartItems = cartItems.filter((item) => {
        if (!item.productId) {
          console.log(
            `CartService: Skipping cart item ${item._id} - missing productId`
          );
          return false;
        }
        return true;
      });

      console.log(
        `CartService: Found ${validCartItems.length} valid cart items after filtering`
      );

      const populatedItems = await Cart.populate(validCartItems, {
        path: "productId",
        select: "name price image minOrder colors sizes",
      });

      const finalItems = populatedItems
        .filter((item) => {
          if (!item.productId || !item.productId._id) {
            console.log(
              `CartService: Skipping cart item ${item._id} - product not found or deleted`
            );
            return false;
          }
          return true;
        })
        .map((item) => ({
          ...item.toObject(),
          unitPrice: item.unitPrice || item.productId.price,
          subtotal: (item.unitPrice || item.productId.price) * item.quantity,
        }));

      console.log(
        `CartService: Returning ${finalItems.length} final cart items`
      );
      return finalItems;
    } catch (error) {
      console.error("CartService: Error fetching cart:", error.message);
      throw new Error(`Database error while fetching cart: ${error.message}`);
    }
  }

  static async addToCart(
    userId,
    productId,
    quantity,
    customization,
    unitPrice
  ) {
    try {
      console.log(`CartService: Adding item to cart for user ${userId}`);
      console.log("CartService: Item details:", {
        productId,
        quantity,
        customization,
        unitPrice,
      });

      const product = await Product.findById(productId);
      if (!product) {
        throw new Error("Product not found");
      }

      const existingItem = await Cart.findOne({
        userId,
        productId,
        "customization.color": customization?.color || "",
        "customization.size": customization?.size || "",
      });

      if (existingItem) {
        existingItem.quantity += quantity;
        await existingItem.save();
        console.log(
          `CartService: Updated existing cart item ${existingItem._id}`
        );
        return existingItem;
      } else {
        const cartItem = new Cart({
          userId,
          productId,
          productName: product.name,
          quantity,
          unitPrice: unitPrice || product.price,
          customization: customization || {},
        });

        await cartItem.save();
        console.log(`CartService: Created new cart item ${cartItem._id}`);
        return cartItem;
      }
    } catch (error) {
      console.error("CartService: Error adding item to cart:", error.message);
      throw new Error(
        `Database error while adding item to cart: ${error.message}`
      );
    }
  }

  static async updateItem(userId, itemId, quantity) {
    try {
      console.log(
        `CartService: Updating cart item ${itemId} for user ${userId}`
      );

      const cartItem = await Cart.findOne({ _id: itemId, userId });
      if (!cartItem) {
        throw new Error("Cart item not found");
      }

      cartItem.quantity = quantity;
      await cartItem.save();

      console.log(
        `CartService: Updated cart item ${itemId} quantity to ${quantity}`
      );
      return cartItem;
    } catch (error) {
      console.error("CartService: Error updating cart item:", error.message);
      throw new Error(
        `Database error while updating cart item: ${error.message}`
      );
    }
  }

  static async removeItem(userId, itemId) {
    try {
      console.log(
        `CartService: Removing cart item ${itemId} for user ${userId}`
      );

      const result = await Cart.deleteOne({ _id: itemId, userId });
      if (result.deletedCount === 0) {
        throw new Error("Cart item not found");
      }

      console.log(`CartService: Removed cart item ${itemId}`);
      return { success: true };
    } catch (error) {
      console.error("CartService: Error removing cart item:", error.message);
      throw new Error(
        `Database error while removing cart item: ${error.message}`
      );
    }
  }

  static async clearCart(userId) {
    try {
      console.log(`CartService: Clearing cart for user ${userId}`);

      const result = await Cart.deleteMany({ userId });
      console.log(
        `CartService: Cleared ${result.deletedCount} items from cart`
      );
      return { success: true };
    } catch (error) {
      console.error("CartService: Error clearing cart:", error.message);
      throw new Error(`Database error while clearing cart: ${error.message}`);
    }
  }

  static async getCartSummary(userId) {
    try {
      console.log(`CartService: Calculating cart summary for user ${userId}`);

      const cartItems = await Cart.find({ userId });

      const validItems = cartItems.filter((item) => {
        if (!item.productId) {
          console.log(
            `CartService: Skipping invalid cart item ${item._id} in summary calculation`
          );
          return false;
        }
        return true;
      });

      const itemCount = validItems.reduce(
        (total, item) => total + item.quantity,
        0
      );
      const subtotal = validItems.reduce(
        (total, item) => total + item.quantity * item.unitPrice,
        0
      );

      const summary = {
        itemCount,
        subtotal: Math.round(subtotal * 100) / 100,
        discount: 0,
        shipping: 0,
        total: Math.round(subtotal * 100) / 100,
      };

      console.log("CartService: Cart summary calculated:", summary);
      return summary;
    } catch (error) {
      console.error(
        "CartService: Error calculating cart summary:",
        error.message
      );
      throw new Error(
        `Database error while calculating cart summary: ${error.message}`
      );
    }
  }
}

module.exports = CartService;
