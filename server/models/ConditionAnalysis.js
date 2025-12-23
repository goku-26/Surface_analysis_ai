const mongoose = require('mongoose');

const conditionAnalysisSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  surfaceAnalysisId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SurfaceAnalysis',
    required: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  detectedConditions: {
    cracks: {
      detected: Boolean,
      severity: Number, // 0-100 percentage
      areas: [{
        x: Number,
        y: Number,
        width: Number,
        height: Number
      }]
    },
    dampness: {
      detected: Boolean,
      severity: Number,
      areas: [{
        x: Number,
        y: Number,
        width: Number,
        height: Number
      }]
    },
    seepage: {
      detected: Boolean,
      severity: Number,
      areas: [{
        x: Number,
        y: Number,
        width: Number,
        height: Number
      }]
    },
    moisture: {
      detected: Boolean,
      severity: Number,
      areas: [{
        x: Number,
        y: Number,
        width: Number,
        height: Number
      }]
    },
    algaeFungal: {
      detected: Boolean,
      severity: Number,
      hasEfflorescence: Boolean,
      areas: [{
        x: Number,
        y: Number,
        width: Number,
        height: Number
      }]
    }
  },
  overallSeverity: {
    type: Number,
    default: 0
  },
  recommendedProducts: {
    baseSolution: [{
      productName: String,
      productId: String,
      category: String
    }],
    primer: [{
      productName: String,
      productId: String,
      category: String
    }],
    topcoat: [{
      productName: String,
      productId: String,
      category: String
    }]
  },
  paintQuantity: {
    totalLiters: Number,
    units: Number,
    coveragePerLiter: {
      type: Number,
      default: 120 // sq ft per liter
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ConditionAnalysis', conditionAnalysisSchema);

