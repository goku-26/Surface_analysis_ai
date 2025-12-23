const mongoose = require('mongoose');

const shadeRecommendationSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  preferences: {
    colorFamily: {
      type: String,
      enum: ['warm', 'cool', 'neutral', 'bold'],
      required: true
    },
    mood: {
      type: String,
      enum: ['calm', 'vibrant', 'natural', 'luxury']
    },
    inspirationImageUrl: String,
    dominantShades: [{
      hex: String,
      rgb: {
        r: Number,
        g: Number,
        b: Number
      },
      percentage: Number
    }]
  },
  recommendedShades: [{
    shadeName: String,
    shadeCode: String,
    hex: String,
    rgb: {
      r: Number,
      g: Number,
      b: Number
    },
    category: String,
    description: String,
    woodFinishMatch: String
  }],
  trendingCombinations: [{
    primary: {
      shadeName: String,
      shadeCode: String,
      hex: String,
      category: String,
      description: String
    },
    accent: {
      shadeName: String,
      shadeCode: String,
      hex: String,
      category: String,
      description: String
    },
    description: String
  }],
  woodFinishTones: {
    matchedFinishes: [{
      shadeName: String,
      shadeCode: String,
      shadeHex: String,
      woodFinish: String,
      compatibility: String
    }],
    popularFinishes: [{
      name: String,
      hex: String,
      description: String
    }]
  },
  visualizationImages: [{
    originalImageUrl: String,
    visualizedImageUrl: String,
    appliedShades: [{
      shadeCode: String,
      area: String
    }]
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ShadeRecommendation', shadeRecommendationSchema);

