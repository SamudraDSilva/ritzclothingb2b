const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  count: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Update count when products are added/removed
categorySchema.methods.updateCount = async function() {
  const Product = mongoose.model('Product');
  this.count = await Product.countDocuments({ category: this._id });
  return this.save();
};

module.exports = mongoose.model('Category', categorySchema);