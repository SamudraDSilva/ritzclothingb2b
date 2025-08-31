const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

class ReviewService {
  static async createReview(userId, reviewData) {
    try {
      console.log(`Creating review for user ${userId}:`, reviewData);

      const { productId, orderId, rating, title, comment, images = [], qualityRating, deliveryRating, communicationRating } = reviewData;

      // Validate required fields
      if (!productId || !rating || !title || !comment) {
        throw new Error('Product ID, rating, title, and comment are required');
      }

      if (rating < 1 || rating > 5) {
        throw new Error('Rating must be between 1 and 5');
      }

      // Verify product exists
      const product = await Product.findById(productId);
      if (!product) {
        throw new Error('Product not found');
      }

      // If orderId is provided, verify order exists and belongs to user
      if (orderId) {
        const order = await Order.findOne({ _id: orderId, userId });
        if (!order) {
          throw new Error('Order not found or unauthorized');
        }

        // Check if review already exists for this order (only for verified purchases)
        const existingReview = await Review.findOne({ userId, productId, orderId });
        if (existingReview) {
          throw new Error('Review already exists for this product and order');
        }
      }

      const review = new Review({
        userId,
        productId,
        orderId: orderId || undefined,
        rating,
        title,
        comment,
        images,
        qualityRating: qualityRating || rating,
        deliveryRating: deliveryRating || rating,
        communicationRating: communicationRating || rating
      });

      const savedReview = await review.save();

      // Update product rating
      await this.updateProductRating(productId);

      const populatedReview = await Review.findById(savedReview._id)
        .populate('userId', 'firstName lastName')
        .populate('productId', 'name')
        .populate('orderId', 'orderNumber')
        .populate('replies.userId', 'firstName lastName');

      console.log(`Review created successfully: ${savedReview._id}`);
      return populatedReview;
    } catch (error) {
      console.error('Error creating review:', error);
      throw error;
    }
  }

  static async getProductReviews(productId, page = 1, limit = 10, sortBy = 'newest') {
    try {
      console.log(`Fetching reviews for product ${productId} with sort: ${sortBy}`);

      const skip = (page - 1) * limit;

      // Build sort object
      let sort = {};
      switch (sortBy) {
        case 'oldest':
          sort = { isPinned: -1, createdAt: 1 };
          break;
        case 'rating-high':
          sort = { isPinned: -1, rating: -1, createdAt: -1 };
          break;
        case 'rating-low':
          sort = { isPinned: -1, rating: 1, createdAt: -1 };
          break;
        case 'helpful':
          sort = { isPinned: -1, isHelpful: -1, createdAt: -1 };
          break;
        case 'newest':
        default:
          sort = { isPinned: -1, createdAt: -1 };
          break;
      }

      const reviews = await Review.find({ 
        productId, 
        isRemoved: { $ne: true } 
      })
        .populate('userId', 'firstName lastName')
        .populate('orderId', 'orderNumber')
        .populate('replies.userId', 'firstName lastName')
        .sort(sort)
        .skip(skip)
        .limit(limit);

      const totalReviews = await Review.countDocuments({ 
        productId, 
        isRemoved: { $ne: true } 
      });

      console.log(`Found ${reviews.length} reviews for product ${productId}`);
      return {
        reviews,
        totalReviews,
        currentPage: page,
        totalPages: Math.ceil(totalReviews / limit)
      };
    } catch (error) {
      console.error('Error fetching product reviews:', error);
      throw error;
    }
  }

  static async getUserReviews(userId, page = 1, limit = 10) {
    try {
      console.log(`Fetching reviews for user ${userId}`);

      const skip = (page - 1) * limit;

      const reviews = await Review.find({ 
        userId, 
        isRemoved: { $ne: true } 
      })
        .populate('productId', 'name image')
        .populate('orderId', 'orderNumber')
        .populate('replies.userId', 'firstName lastName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const totalReviews = await Review.countDocuments({ 
        userId, 
        isRemoved: { $ne: true } 
      });

      console.log(`Found ${reviews.length} reviews for user ${userId}`);
      return {
        reviews,
        totalReviews,
        currentPage: page,
        totalPages: Math.ceil(totalReviews / limit)
      };
    } catch (error) {
      console.error('Error fetching user reviews:', error);
      throw error;
    }
  }

  static async markReviewHelpful(reviewId, userId) {
    try {
      console.log(`Marking review ${reviewId} as helpful by user ${userId}`);

      const review = await Review.findById(reviewId);
      if (!review) {
        throw new Error('Review not found');
      }

      // Check if user already marked this review as helpful
      if (review.helpfulUsers.includes(userId)) {
        throw new Error('You have already marked this review as helpful');
      }

      // Add user to helpful users and increment count
      const updatedReview = await Review.findByIdAndUpdate(
        reviewId,
        { 
          $inc: { isHelpful: 1 },
          $push: { helpfulUsers: userId }
        },
        { new: true }
      );

      console.log(`Review ${reviewId} marked as helpful`);
      return updatedReview;
    } catch (error) {
      console.error('Error marking review as helpful:', error);
      throw error;
    }
  }

  static async addReplyToReview(reviewId, userId, comment) {
    try {
      console.log(`Adding reply to review ${reviewId} by user ${userId}`);

      if (!comment || !comment.trim()) {
        throw new Error('Reply comment is required');
      }

      const review = await Review.findByIdAndUpdate(
        reviewId,
        {
          $push: {
            replies: {
              userId,
              comment: comment.trim(),
              createdAt: new Date()
            }
          }
        },
        { new: true }
      ).populate('userId', 'firstName lastName')
        .populate('orderId', 'orderNumber')
        .populate('replies.userId', 'firstName lastName');

      if (!review) {
        throw new Error('Review not found');
      }

      console.log(`Reply added to review ${reviewId}`);
      return review;
    } catch (error) {
      console.error('Error adding reply to review:', error);
      throw error;
    }
  }

  static async pinReview(reviewId) {
    try {
      console.log(`Pinning review ${reviewId}`);

      const review = await Review.findByIdAndUpdate(
        reviewId,
        { isPinned: true },
        { new: true }
      );

      if (!review) {
        throw new Error('Review not found');
      }

      console.log(`Review ${reviewId} pinned`);
      return review;
    } catch (error) {
      console.error('Error pinning review:', error);
      throw error;
    }
  }

  static async unpinReview(reviewId) {
    try {
      console.log(`Unpinning review ${reviewId}`);

      const review = await Review.findByIdAndUpdate(
        reviewId,
        { isPinned: false },
        { new: true }
      );

      if (!review) {
        throw new Error('Review not found');
      }

      console.log(`Review ${reviewId} unpinned`);
      return review;
    } catch (error) {
      console.error('Error unpinning review:', error);
      throw error;
    }
  }

  static async removeReview(reviewId) {
    try {
      console.log(`Removing review ${reviewId}`);

      const review = await Review.findByIdAndUpdate(
        reviewId,
        { isRemoved: true },
        { new: true }
      );

      if (!review) {
        throw new Error('Review not found');
      }

      // Update product rating after removing review
      await this.updateProductRating(review.productId);

      console.log(`Review ${reviewId} removed`);
      return review;
    } catch (error) {
      console.error('Error removing review:', error);
      throw error;
    }
  }

  static async updateProductRating(productId) {
    try {
      console.log(`Updating rating for product ${productId}`);

      const reviews = await Review.find({ 
        productId, 
        isRemoved: { $ne: true } 
      });

      if (reviews.length === 0) {
        await Product.findByIdAndUpdate(productId, {
          rating: 0,
          reviews: 0
        });
        console.log(`Reset product ${productId} rating - no reviews found`);
        return;
      }

      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / reviews.length;

      await Product.findByIdAndUpdate(productId, {
        rating: Math.round(averageRating * 10) / 10,
        reviews: reviews.length
      });

      console.log(`Updated product ${productId} rating to ${averageRating} (${reviews.length} reviews)`);
    } catch (error) {
      console.error('Error updating product rating:', error);
      throw error;
    }
  }

  static async addAdminResponse(reviewId, adminResponse) {
    try {
      console.log(`Adding admin response to review ${reviewId}`);

      const review = await Review.findByIdAndUpdate(
        reviewId,
        {
          adminResponse,
          adminResponseDate: new Date()
        },
        { new: true }
      ).populate('userId', 'firstName lastName')
        .populate('productId', 'name');

      if (!review) {
        throw new Error('Review not found');
      }

      console.log(`Admin response added to review ${reviewId}`);
      return review;
    } catch (error) {
      console.error('Error adding admin response:', error);
      throw error;
    }
  }
}

module.exports = ReviewService;