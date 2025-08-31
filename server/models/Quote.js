const mongoose = require('mongoose');

const quoteSchema = new mongoose.Schema({
  quoteNumber: {
    type: String,
    unique: true,
    sparse: true // This allows multiple null values but ensures uniqueness when value exists
  },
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
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  color: {
    type: String,
    required: true
  },
  size: {
    type: String,
    required: true
  },
  hasLogo: {
    type: Boolean,
    default: false
  },
  logoPosition: {
    type: String,
    enum: ['chest', 'back', 'sleeve', 'custom'],
    default: 'chest'
  },
  logoSize: {
    type: Number,
    min: 1,
    max: 20,
    default: 5
  },
  customRequirements: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'expired'],
    default: 'pending'
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  validUntil: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days from now
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Generate quote number before saving
quoteSchema.pre('save', async function(next) {
  if (!this.quoteNumber) {
    try {
      const count = await mongoose.model('Quote').countDocuments();
      this.quoteNumber = `QT${String(count + 1).padStart(6, '0')}`;
    } catch (error) {
      console.error('Error generating quote number:', error);
      // Fallback to timestamp-based number
      this.quoteNumber = `QT${Date.now()}`;
    }
  }
  next();
});

// Calculate total amount before saving
quoteSchema.pre('save', function(next) {
  if (this.unitPrice && this.quantity) {
    this.totalAmount = this.unitPrice * this.quantity;
  }
  next();
});

module.exports = mongoose.model('Quote', quoteSchema);