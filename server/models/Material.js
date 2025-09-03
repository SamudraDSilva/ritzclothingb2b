const mongoose = require('mongoose');

const materialSchema = new mongoose.Schema({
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
  type: {
    type: String,
    enum: ['natural', 'synthetic', 'blend'],
    default: 'natural'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Material', materialSchema);