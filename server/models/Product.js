const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productId: {
    type: String,
    required: true,
    unique: true
  },
  productName: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['putty', 'primer', 'topcoat', 'waterproofing'],
    required: true
  },
  subCategory: {
    type: String
  },
  description: {
    type: String
  },
  coverage: {
    squareFeetPerLiter: {
      type: Number,
      default: 120
    },
    squareMetersPerLiter: {
      type: Number,
      default: 11.15
    }
  },
  applicableConditions: [{
    condition: {
      type: String,
      enum: ['cracks', 'dampness', 'seepage', 'moisture', 'algaeFungal', 'efflorescence']
    },
    minSeverity: Number,
    maxSeverity: Number
  }],
  severityRules: {
    minSeverity: Number,
    maxSeverity: Number,
    requiresEfflorescence: Boolean
  },
  price: {
    type: Number
  },
  unit: {
    type: String,
    default: 'liter'
  },
  isActive: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Product', productSchema);

