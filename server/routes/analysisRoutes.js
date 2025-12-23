const express = require('express');
const router = express.Router();
const multer = require('multer');
const SurfaceAnalysis = require('../models/SurfaceAnalysis');
const ConditionAnalysis = require('../models/ConditionAnalysis');
const surfaceAnalysisService = require('../services/surfaceAnalysisService');
const conditionAnalysisService = require('../services/conditionAnalysisService');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Complete analysis: Surface + Condition + Product Recommendation
router.post('/complete', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }
    
    const userId = req.body.userId || 'default-user';
    const imageBuffer = req.file.buffer;
    const imageUrl = `/uploads/${Date.now()}_${req.file.originalname}`;
    
    // Step 1: Surface Analysis
    const surfaceResult = await surfaceAnalysisService.analyzeSurface(imageBuffer, imageUrl);
    const surfaceAnalysis = new SurfaceAnalysis({
      userId,
      imageUrl: surfaceResult.imageUrl,
      originalImageUrl: imageUrl,
      surfaceArea: surfaceResult.surfaceArea,
      paintableArea: surfaceResult.paintableArea,
      nonPaintableArea: surfaceResult.nonPaintableArea,
      detectedSurfaces: surfaceResult.detectedSurfaces
    });
    await surfaceAnalysis.save();
    
    // Step 2: Condition Analysis
    const conditionResult = await conditionAnalysisService.analyzeConditions(imageBuffer, imageUrl);
    const hasEfflorescence = conditionResult.detectedConditions.algaeFungal?.hasEfflorescence || false;
    const overallSeverity = conditionResult.overallSeverity;
    
    // Step 3: Product Recommendation
    const productRecommendation = await conditionAnalysisService.recommendProducts(
      conditionResult.detectedConditions,
      overallSeverity,
      hasEfflorescence,
      surfaceResult.paintableArea.squareFeet
    );
    
    // Save condition analysis
    const conditionAnalysis = new ConditionAnalysis({
      userId,
      surfaceAnalysisId: surfaceAnalysis._id,
      imageUrl,
      detectedConditions: conditionResult.detectedConditions,
      overallSeverity,
      recommendedProducts: productRecommendation.recommendedProducts,
      paintQuantity: productRecommendation.paintQuantity
    });
    await conditionAnalysis.save();
    
    res.json({
      success: true,
      data: {
        surfaceAnalysis: {
          id: surfaceAnalysis._id,
          ...surfaceResult
        },
        conditionAnalysis: {
          id: conditionAnalysis._id,
          detectedConditions: conditionResult.detectedConditions,
          overallSeverity,
          hasEfflorescence: hasEfflorescence
        },
        productRecommendation: productRecommendation.recommendedProducts,
        paintQuantity: productRecommendation.paintQuantity
      }
    });
  } catch (error) {
    console.error('Complete analysis error:', error);
    res.status(500).json({ error: 'Failed to perform complete analysis', details: error.message });
  }
});

// Get condition analysis by ID
router.get('/condition/:analysisId', async (req, res) => {
  try {
    const analysis = await ConditionAnalysis.findById(req.params.analysisId)
      .populate('surfaceAnalysisId');
    
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }
    
    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Get condition analysis error:', error);
    res.status(500).json({ error: 'Failed to get analysis', details: error.message });
  }
});

module.exports = router;

