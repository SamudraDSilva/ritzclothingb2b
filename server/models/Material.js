const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Material name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Material name cannot exceed 50 characters']
  },
  description: {
    type: String,
    required: [true, 'Material description is required'],
    trim: true,
    maxlength: [200, 'Material description cannot exceed 200 characters']
  },
  type: {
    type: String,
    required: [true, 'Material type is required'],
    trim: true
  },
  properties: {
    durability: {
      type: Number,
      min: 1,
      max: 10
    },
    comfort: {
      type: Number,
      min: 1,
      max: 10
    },
    breathability: {
      type: Number,
      min: 1,
      max: 10
    }
  },
  careInstructions: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
materialSchema.index({ name: 1 });
materialSchema.index({ type: 1 });
materialSchema.index({ isActive: 1 });

module.exports = mongoose.model('Material', materialSchema);