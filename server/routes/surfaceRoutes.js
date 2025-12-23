const express = require('express');
const router = express.Router();
const multer = require('multer');
const SurfaceAnalysis = require('../models/SurfaceAnalysis');
const surfaceAnalysisService = require('../services/surfaceAnalysisService');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Upload and analyze surface
router.post('/analyze', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }
    
    const userId = req.body.userId || 'default-user';
    const imageBuffer = req.file.buffer;
    const imageUrl = `/uploads/${Date.now()}_${req.file.originalname}`;
    
    // Analyze surface
    const analysisResult = await surfaceAnalysisService.analyzeSurface(imageBuffer, imageUrl);
    
    // Save to database
    const surfaceAnalysis = new SurfaceAnalysis({
      userId,
      imageUrl: analysisResult.imageUrl,
      originalImageUrl: imageUrl,
      surfaceArea: analysisResult.surfaceArea,
      paintableArea: analysisResult.paintableArea,
      nonPaintableArea: analysisResult.nonPaintableArea,
      detectedSurfaces: analysisResult.detectedSurfaces
    });
    
    await surfaceAnalysis.save();
    
    res.json({
      success: true,
      data: {
        analysisId: surfaceAnalysis._id,
        ...analysisResult
      }
    });
  } catch (error) {
    console.error('Surface analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze surface', details: error.message });
  }
});

// Get analysis by ID
router.get('/:analysisId', async (req, res) => {
  try {
    const analysis = await SurfaceAnalysis.findById(req.params.analysisId);
    
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis not found' });
    }
    
    res.json({
      success: true,
      data: analysis
    });
  } catch (error) {
    console.error('Get analysis error:', error);
    res.status(500).json({ error: 'Failed to get analysis', details: error.message });
  }
});

// Get all analyses for a user
router.get('/user/:userId', async (req, res) => {
  try {
    const analyses = await SurfaceAnalysis.find({ userId: req.params.userId })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: analyses
    });
  } catch (error) {
    console.error('Get user analyses error:', error);
    res.status(500).json({ error: 'Failed to get analyses', details: error.message });
  }
});

module.exports = router;

