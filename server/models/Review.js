const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: false // Allow reviews without orders
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  comment: {
    type: String,
    required: true,
    trim: true
  },
  images: [{
    type: String
  }],
  qualityRating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5
  },
  deliveryRating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5
  },
  communicationRating: {
    type: Number,
    min: 1,
    max: 5,
    default: 5
  },
  isVerified: {
    type: Boolean,
    default: function() {
      // Mark as verified if there's an associated order
      return !!this.orderId;
    }
  },
  isHelpful: {
    type: Number,
    default: 0
  },
  helpfulUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  replies: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    comment: {
      type: String,
      required: true,
      trim: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  adminResponse: {
    type: String,
    default: ''
  },
  adminResponseDate: {
    type: Date,
    default: null
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  isRemoved: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Only enforce uniqueness for reviews with orders (verified purchases)
reviewSchema.index({ userId: 1, productId: 1, orderId: 1 }, {
  unique: true,
  partialFilterExpression: {
    orderId: { $exists: true, $ne: null }
  }
});

// General indexes for performance
reviewSchema.index({ productId: 1, createdAt: -1 });
reviewSchema.index({ productId: 1, isPinned: -1, createdAt: -1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ userId: 1, productId: 1 });
reviewSchema.index({ isRemoved: 1 });

module.exports = mongoose.model('Review', reviewSchema);