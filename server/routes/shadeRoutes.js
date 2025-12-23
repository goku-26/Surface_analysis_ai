const express = require('express');
const router = express.Router();
const multer = require('multer');
const ShadeRecommendation = require('../models/ShadeRecommendation');
const shadeRecommendationService = require('../services/shadeRecommendationService');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Get shade recommendations
router.post('/recommend', upload.single('inspirationImage'), async (req, res) => {
  try {
    const { colorFamily, mood, userId } = req.body;
    
    if (!colorFamily) {
      return res.status(400).json({ error: 'Color family is required' });
    }
    
    let dominantShades = [];
    
    // Extract dominant shades from inspiration image if provided
    if (req.file) {
      const imageBuffer = req.file.buffer;
      const imageUrl = `/uploads/${Date.now()}_${req.file.originalname}`;
      dominantShades = await shadeRecommendationService.extractDominantShades(imageBuffer, imageUrl);
    }
    
    // Get shade recommendations
    const recommendationResult = await shadeRecommendationService.recommendShades(
      colorFamily,
      mood,
      dominantShades
    );
    
    // Save recommendation
    const shadeRecommendation = new ShadeRecommendation({
      userId: userId || 'default-user',
      preferences: {
        colorFamily,
        mood,
        inspirationImageUrl: req.file ? `/uploads/${Date.now()}_${req.file.originalname}` : null,
        dominantShades
      },
      recommendedShades: recommendationResult.recommendedShades,
      trendingCombinations: recommendationResult.trendingCombinations,
      woodFinishTones: recommendationResult.woodFinishTones
    });
    
    await shadeRecommendation.save();
    
    res.json({
      success: true,
      data: {
        recommendationId: shadeRecommendation._id,
        recommendedShades: recommendationResult.recommendedShades,
        trendingCombinations: recommendationResult.trendingCombinations,
        woodFinishTones: recommendationResult.woodFinishTones,
        dominantShades
      }
    });
  } catch (error) {
    console.error('Shade recommendation error:', error);
    res.status(500).json({ error: 'Failed to get shade recommendations', details: error.message });
  }
});

// Visualize shade on room image
router.post('/visualize', upload.single('roomImage'), async (req, res) => {
  try {
    const { shadeCode, shadeHex, recommendationId } = req.body;
    
    if (!req.file || !shadeCode || !shadeHex) {
      return res.status(400).json({ error: 'Room image, shade code, and shade hex are required' });
    }
    
    const roomImageUrl = `/uploads/${Date.now()}_${req.file.originalname}`;
    
    // Visualize shade on room
    const visualization = await shadeRecommendationService.visualizeShadeOnRoom(
      roomImageUrl,
      shadeCode,
      shadeHex
    );
    
    // Update recommendation with visualization
    if (recommendationId) {
      const recommendation = await ShadeRecommendation.findById(recommendationId);
      if (recommendation) {
        recommendation.visualizationImages.push(visualization);
        await recommendation.save();
      }
    }
    
    res.json({
      success: true,
      data: visualization
    });
  } catch (error) {
    console.error('Shade visualization error:', error);
    res.status(500).json({ error: 'Failed to visualize shade', details: error.message });
  }
});

// Get recommendation by ID
router.get('/:recommendationId', async (req, res) => {
  try {
    const recommendation = await ShadeRecommendation.findById(req.params.recommendationId);
    
    if (!recommendation) {
      return res.status(404).json({ error: 'Recommendation not found' });
    }
    
    res.json({
      success: true,
      data: recommendation
    });
  } catch (error) {
    console.error('Get recommendation error:', error);
    res.status(500).json({ error: 'Failed to get recommendation', details: error.message });
  }
});

module.exports = router;

