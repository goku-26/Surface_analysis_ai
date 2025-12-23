const Product = require('../models/Product');

class ConditionAnalysisService {
  async analyzeConditions(imageBuffer, imageUrl) {
    // Simulate AI processing for condition detection
    // In production, this would use computer vision models
    
    // Mock detection results
    const detectedConditions = {
      cracks: {
        detected: true,
        severity: 8, // percentage
        areas: [
          { x: 100, y: 150, width: 50, height: 200 }
        ]
      },
      dampness: {
        detected: true,
        severity: 15,
        areas: [
          { x: 200, y: 100, width: 100, height: 150 }
        ]
      },
      seepage: {
        detected: false,
        severity: 0,
        areas: []
      },
      moisture: {
        detected: true,
        severity: 12,
        areas: [
          { x: 300, y: 200, width: 80, height: 100 }
        ]
      },
      algaeFungal: {
        detected: true,
        severity: 20,
        hasEfflorescence: true,
        areas: [
          { x: 150, y: 300, width: 120, height: 80 }
        ]
      }
    };
    
    // Calculate overall severity
    const severities = [
      detectedConditions.cracks.severity,
      detectedConditions.dampness.severity,
      detectedConditions.seepage.severity,
      detectedConditions.moisture.severity,
      detectedConditions.algaeFungal.severity
    ];
    const overallSeverity = Math.max(...severities);
    
    return {
      detectedConditions,
      overallSeverity
    };
  }
  
  async recommendProducts(conditions, severity, hasEfflorescence, paintableArea) {
    // Product recommendation logic based on severity and conditions
    // Primary focus: Efflorescence (Fungal Growth) severity-based recommendations
    let recommendedProducts = {
      baseSolution: [],
      primer: [],
      topcoat: []
    };
    
    // Fetch products from database
    const allProducts = await Product.find({ isActive: true });
    
    // Check if efflorescence/fungal growth is detected
    const hasFungalGrowth = conditions.algaeFungal?.detected || false;
    const fungalSeverity = conditions.algaeFungal?.severity || 0;
    const efflorescenceDetected = conditions.algaeFungal?.hasEfflorescence || hasEfflorescence || false;
    
    // Primary recommendation logic based on efflorescence/fungal growth severity
    if (hasFungalGrowth) {
      // First, get all suggested products for efflorescence (regardless of severity)
      // Suggested Putty: Xyz Acrylic Wall Putty/Ready mix primer cum putty/Waterproofing Putty/crystalline waterproofing Putty
      const suggestedPutty = allProducts.filter(p => 
        p.category === 'putty' && (
          p.productName.toLowerCase().includes('acrylic wall putty') ||
          p.productName.toLowerCase().includes('ready-mix') ||
          p.productName.toLowerCase().includes('waterproofing putty') ||
          p.productName.toLowerCase().includes('crystalline')
        )
      );
      
      // Suggested Primer: Xyz Premium Primer water Based/Premium Primer Solvent Based/Xyz Perma Damp Protect Interior/Excel Alkali Primer
      const suggestedPrimer = allProducts.filter(p => 
        p.category === 'primer' && (
          p.productName.toLowerCase().includes('premium primer') ||
          p.productName.toLowerCase().includes('damp protect interior') ||
          p.productName.toLowerCase().includes('alkali primer')
        )
      );
      
      // Efflorescence/Fungal Growth severity-based recommendations
      if (fungalSeverity >= 0 && fungalSeverity <= 5) {
        // 0-5%: Damp Protect Interior + WP Putty
        const severityPrimer = allProducts.filter(p => 
          p.productName.toLowerCase().includes('damp protect interior') ||
          p.productName.toLowerCase().includes('perma damp protect interior')
        );
        const severityBase = allProducts.filter(p => 
          p.productName.toLowerCase().includes('waterproofing putty') ||
          p.productName.toLowerCase().includes('wp putty')
        );
        
        // Combine severity-based with suggested products
        recommendedProducts.primer = [...severityPrimer, ...suggestedPrimer];
        recommendedProducts.baseSolution = [...severityBase, ...suggestedPutty];
      } else if (fungalSeverity >= 6 && fungalSeverity <= 10) {
        // 6-10%: Damp Protect Interior + Crystal Seal OR Damp Lock + Damp Protect Interior
        // Option 1: Damp Protect Interior + Crystal Seal
        const option1Primer = allProducts.filter(p => 
          p.productName.toLowerCase().includes('damp protect interior') ||
          p.productName.toLowerCase().includes('perma damp protect interior')
        );
        const option1Base = allProducts.filter(p => 
          p.productName.toLowerCase().includes('crystal seal')
        );
        
        // Option 2: Damp Lock + Damp Protect Interior
        const option2Base = allProducts.filter(p => 
          p.productName.toLowerCase().includes('damp lock')
        );
        const option2Primer = allProducts.filter(p => 
          p.productName.toLowerCase().includes('damp protect interior') ||
          p.productName.toLowerCase().includes('perma damp protect interior')
        );
        
        // Combine both options with suggested products
        recommendedProducts.baseSolution = [...option1Base, ...option2Base, ...suggestedPutty];
        recommendedProducts.primer = [...option1Primer, ...option2Primer, ...suggestedPrimer];
      } else if (fungalSeverity >= 11 && fungalSeverity <= 25) {
        // 11-25%: Damp Lock + Crystal Seal OR Damp Lock + Damp Protect Interior
        // Option 1: Damp Lock + Crystal Seal
        const option1Base = allProducts.filter(p => 
          p.productName.toLowerCase().includes('damp lock')
        );
        const option1Primer = allProducts.filter(p => 
          p.productName.toLowerCase().includes('crystal seal')
        );
        
        // Option 2: Damp Lock + Damp Protect Interior
        const option2Base = allProducts.filter(p => 
          p.productName.toLowerCase().includes('damp lock')
        );
        const option2Primer = allProducts.filter(p => 
          p.productName.toLowerCase().includes('damp protect interior') ||
          p.productName.toLowerCase().includes('perma damp protect interior')
        );
        
        // Combine both options with suggested products
        recommendedProducts.baseSolution = [...option1Base, ...option2Base, ...suggestedPutty];
        recommendedProducts.primer = [...option1Primer, ...option2Primer, ...suggestedPrimer];
      } else if (fungalSeverity > 25) {
        if (efflorescenceDetected) {
          // >25% with efflorescence: Super 2K on brick wall + Crystal Seal OR Super 2K on brick wall + Damp Protect Interior
          const baseProducts = allProducts.filter(p => 
            p.productName.toLowerCase().includes('super 2k') && 
            p.productName.toLowerCase().includes('brick')
          );
          
          // Option 1: Super 2K on brick wall + Crystal Seal
          const option1Primer = allProducts.filter(p => 
            p.productName.toLowerCase().includes('crystal seal')
          );
          
          // Option 2: Super 2K on brick wall + Damp Protect Interior
          const option2Primer = allProducts.filter(p => 
            p.productName.toLowerCase().includes('damp protect interior') ||
            p.productName.toLowerCase().includes('perma damp protect interior')
          );
          
          // Combine severity-based with suggested products
          recommendedProducts.baseSolution = [...baseProducts, ...suggestedPutty];
          recommendedProducts.primer = [...option1Primer, ...option2Primer, ...suggestedPrimer];
        } else {
          // >25% without efflorescence: Super 2K on plaster + Crystal Seal OR Super 2K on plaster + Damp Protect Interior
          const baseProducts = allProducts.filter(p => 
            p.productName.toLowerCase().includes('super 2k') && 
            p.productName.toLowerCase().includes('plaster')
          );
          
          // Option 1: Super 2K on plaster + Crystal Seal
          const option1Primer = allProducts.filter(p => 
            p.productName.toLowerCase().includes('crystal seal')
          );
          
          // Option 2: Super 2K on plaster + Damp Protect Interior
          const option2Primer = allProducts.filter(p => 
            p.productName.toLowerCase().includes('damp protect interior') ||
            p.productName.toLowerCase().includes('perma damp protect interior')
          );
          
          // Combine severity-based with suggested products
          recommendedProducts.baseSolution = [...baseProducts, ...suggestedPutty];
          recommendedProducts.primer = [...option1Primer, ...option2Primer, ...suggestedPrimer];
        }
      }
    } else {
      // For other conditions (cracks, dampness, seepage, moisture), use general recommendations
      // Putty suggestions: Xyz Acrylic Wall Putty/Ready mix primer cum putty/Waterproofing Putty/crystalline waterproofing Putty
      recommendedProducts.baseSolution = allProducts.filter(p => 
        p.category === 'putty' && (
          p.productName.toLowerCase().includes('acrylic wall putty') ||
          p.productName.toLowerCase().includes('ready-mix') ||
          p.productName.toLowerCase().includes('waterproofing putty') ||
          p.productName.toLowerCase().includes('crystalline')
        )
      );
      
      // Primer suggestions: Xyz Premium Primer water Based/Premium Primer Solvent Based/Xyz Perma Damp Protect Interior/Excel Alkali Primer
      recommendedProducts.primer = allProducts.filter(p => 
        p.category === 'primer' && (
          p.productName.toLowerCase().includes('premium primer') ||
          p.productName.toLowerCase().includes('damp protect interior') ||
          p.productName.toLowerCase().includes('alkali primer')
        )
      );
    }
    
    // Add topcoat recommendations (all luxury and premium interior products)
    recommendedProducts.topcoat = allProducts.filter(p => 
      p.category === 'topcoat' && 
      (p.subCategory === 'luxury' || p.subCategory === 'premium')
    );
    
    // Remove duplicates based on productId
    const removeDuplicates = (arr) => {
      const seen = new Set();
      return arr.filter(item => {
        if (seen.has(item.productId)) {
          return false;
        }
        seen.add(item.productId);
        return true;
      });
    };
    
    recommendedProducts.baseSolution = removeDuplicates(recommendedProducts.baseSolution);
    recommendedProducts.primer = removeDuplicates(recommendedProducts.primer);
    recommendedProducts.topcoat = removeDuplicates(recommendedProducts.topcoat);
    
    // If no products found, add default recommendations
    if (recommendedProducts.baseSolution.length === 0) {
      recommendedProducts.baseSolution = allProducts.filter(p => 
        p.category === 'putty'
      ).slice(0, 4);
    }
    
    if (recommendedProducts.primer.length === 0) {
      recommendedProducts.primer = allProducts.filter(p => 
        p.category === 'primer'
      ).slice(0, 4);
    }
    
    if (recommendedProducts.topcoat.length === 0) {
      recommendedProducts.topcoat = allProducts.filter(p => 
        p.category === 'topcoat'
      ).slice(0, 4);
    }
    
    // Calculate paint quantity based on coverage (1 litre covers 120 sq. ft)
    const coveragePerLiter = 120; // sq ft per liter
    const totalLiters = Math.ceil(paintableArea / coveragePerLiter);
    const units = Math.ceil(totalLiters / 4); // Assuming 4 liters per unit
    
    return {
      recommendedProducts,
      paintQuantity: {
        totalLiters,
        units,
        coveragePerLiter,
        paintableArea
      }
    };
  }
}

module.exports = new ConditionAnalysisService();

