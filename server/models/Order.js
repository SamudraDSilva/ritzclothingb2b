const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  productName: {
    type: String,
    required: true
  },
  productImage: {
    type: String,
    default: ''
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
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
  customization: {
    color: String,
    size: String,
    logo: {
      type: Boolean,
      default: false
    },
    position: String,
    logoUrl: String,
    specialInstructions: String
  },
  sizeBreakdown: [{
    size: {
      type: String,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    }
  }],
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending',
    index: true
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  timeline: [{
    status: String,
    date: {
      type: Date,
      default: Date.now
    },
    description: String,
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  adminNotes: [{
    note: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  deliveryDate: {
    type: Date
  },
  trackingNumber: {
    type: String,
    default: ''
  },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Pre-save hook to generate order number
orderSchema.pre('save', async function(next) {
  if (this.isNew && !this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `ORD-${String(count + 1).padStart(6, '0')}`;
  }

  // Calculate total amount
  this.totalAmount = this.quantity * this.unitPrice;

  // Initialize timeline if not exists
  if (this.isNew && (!this.timeline || this.timeline.length === 0)) {
    this.timeline = [{
      status: 'Order Placed',
      date: new Date(),
      description: 'Your order has been successfully placed'
    }];
  }

  next();
});

// Remove duplicate index definition - only keep the compound index
orderSchema.index({ userId: 1, createdAt: -1 });

console.log('Creating Order model with pre-save hook...');
const Order = mongoose.model('Order', orderSchema);
console.log('Order model created successfully');

module.exports = Order;