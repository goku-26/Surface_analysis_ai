const mongoose = require('mongoose');

const surfaceAnalysisSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    required: true
  },
  originalImageUrl: {
    type: String,
    required: true
  },
  surfaceArea: {
    squareFeet: {
      type: Number,
      required: true
    },
    squareMeters: {
      type: Number,
      required: true
    }
  },
  paintableArea: {
    squareFeet: {
      type: Number,
      required: true
    },
    squareMeters: {
      type: Number,
      required: true
    }
  },
  nonPaintableArea: {
    squareFeet: {
      type: Number,
      default: 0
    },
    squareMeters: {
      type: Number,
      default: 0
    }
  },
  detectedSurfaces: {
    walls: {
      area: Number,
      percentage: Number
    },
    glass: {
      area: Number,
      percentage: Number
    },
    pipes: {
      area: Number,
      percentage: Number
    },
    furniture: {
      area: Number,
      percentage: Number
    },
    other: {
      area: Number,
      percentage: Number
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('SurfaceAnalysis', surfaceAnalysisSchema);

