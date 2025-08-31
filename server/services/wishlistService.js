const Wishlist = require('../models/Wishlist.js');
const Product = require('../models/Product.js');

class WishlistService {
  static async addToWishlist(userId, productId) {
    try {
      console.log(`Adding product ${productId} to wishlist for user ${userId}`);
      
      // Check if product exists
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      // Check if item already exists in wishlist
      const existingItem = await Wishlist.findOne({ userId, productId });
      if (existingItem) {
        throw new Error('Product already in wishlist');
      }

      const wishlistItem = new Wishlist({
        userId,
        productId
      });

      const savedItem = await wishlistItem.save();
      console.log(`Product ${productId} added to wishlist successfully`);
      return savedItem;
    } catch (err) {
      console.error(`Error adding to wishlist: ${err.message}`);
      throw new Error(err.message);
    }
  }

  static async getWishlist(userId) {
    try {
      console.log(`Fetching wishlist for user ${userId}`);
      
      const wishlistItems = await Wishlist.find({ userId })
        .populate('productId')
        .sort({ createdAt: -1 });

      // Transform the data to match the expected frontend format
      const items = wishlistItems.map(item => ({
        _id: item._id,
        product: {
          _id: item.productId._id,
          name: item.productId.name,
          description: item.productId.description,
          price: item.productId.price,
          image: item.productId.image,
          category: item.productId.category,
          rating: item.productId.rating || 4.5,
          reviews: item.productId.reviews || 0,
          minOrder: item.productId.minOrder
        },
        createdAt: item.createdAt
      }));

      console.log(`Found ${items.length} items in wishlist for user ${userId}`);
      return items;
    } catch (err) {
      console.error(`Error fetching wishlist: ${err.message}`);
      throw new Error('Database error while fetching wishlist: ' + err.message);
    }
  }

  static async removeFromWishlist(userId, itemId) {
    try {
      console.log(`Removing item ${itemId} from wishlist for user ${userId}`);
      
      const result = await Wishlist.deleteOne({ _id: itemId, userId });
      
      if (result.deletedCount === 0) {
        throw new Error('Wishlist item not found or unauthorized');
      }

      console.log(`Item ${itemId} removed from wishlist successfully`);
      return true;
    } catch (err) {
      console.error(`Error removing from wishlist: ${err.message}`);
      throw new Error(err.message);
    }
  }

  static async getWishlistCount(userId) {
    try {
      const count = await Wishlist.countDocuments({ userId });
      return count;
    } catch (err) {
      console.error(`Error getting wishlist count: ${err.message}`);
      throw new Error('Database error while getting wishlist count: ' + err.message);
    }
  }
}

module.exports = WishlistService;