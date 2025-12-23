const mongoose = require('mongoose');
const Product = require('../models/Product');
require('dotenv').config();

const products = [
  // Putty Products
  {
    productId: 'PUTTY-001',
    productName: 'Xyz Acrylic Wall Putty',
    category: 'putty',
    subCategory: 'acrylic',
    description: 'Premium acrylic wall putty for smooth finish',
    coverage: {
      squareFeetPerLiter: 120,
      squareMetersPerLiter: 11.15
    },
    applicableConditions: [
      { condition: 'cracks', minSeverity: 0, maxSeverity: 100 }
    ],
    price: 450,
    unit: 'liter'
  },
  {
    productId: 'PUTTY-002',
    productName: 'Ready-mix Primer cum Putty',
    category: 'putty',
    subCategory: 'ready-mix',
    description: 'Ready to use primer and putty combination',
    coverage: {
      squareFeetPerLiter: 120,
      squareMetersPerLiter: 11.15
    },
    price: 500,
    unit: 'liter'
  },
  {
    productId: 'PUTTY-003',
    productName: 'Waterproofing Putty',
    category: 'putty',
    subCategory: 'waterproofing',
    description: 'Waterproofing Putty (WP Putty) for damp areas - recommended for low severity efflorescence',
    coverage: {
      squareFeetPerLiter: 100,
      squareMetersPerLiter: 9.29
    },
    applicableConditions: [
      { condition: 'dampness', minSeverity: 0, maxSeverity: 100 },
      { condition: 'moisture', minSeverity: 0, maxSeverity: 100 },
      { condition: 'algaeFungal', minSeverity: 0, maxSeverity: 5 }
    ],
    price: 600,
    unit: 'liter'
  },
  {
    productId: 'PUTTY-004',
    productName: 'Crystalline Waterproofing Putty',
    category: 'putty',
    subCategory: 'crystalline',
    description: 'Advanced crystalline waterproofing putty',
    coverage: {
      squareFeetPerLiter: 100,
      squareMetersPerLiter: 9.29
    },
    applicableConditions: [
      { condition: 'seepage', minSeverity: 0, maxSeverity: 100 },
      { condition: 'dampness', minSeverity: 0, maxSeverity: 100 }
    ],
    price: 750,
    unit: 'liter'
  },
  {
    productId: 'PUTTY-005',
    productName: 'Super 2K on Plaster',
    category: 'putty',
    subCategory: 'super-2k',
    description: 'Super 2K putty for plaster surfaces',
    coverage: {
      squareFeetPerLiter: 100,
      squareMetersPerLiter: 9.29
    },
    applicableConditions: [
      { condition: 'dampness', minSeverity: 25, maxSeverity: 100 }
    ],
    price: 850,
    unit: 'liter'
  },
  {
    productId: 'PUTTY-006',
    productName: 'Super 2K on Brick Wall',
    category: 'putty',
    subCategory: 'super-2k',
    description: 'Super 2K putty for brick wall surfaces',
    coverage: {
      squareFeetPerLiter: 100,
      squareMetersPerLiter: 9.29
    },
    applicableConditions: [
      { condition: 'algaeFungal', minSeverity: 25, maxSeverity: 100 },
      { condition: 'efflorescence', minSeverity: 0, maxSeverity: 100 }
    ],
    price: 900,
    unit: 'liter'
  },
  
  // Primer Products
  {
    productId: 'PRIMER-001',
    productName: 'Xyz Premium Primer (Water-based)',
    category: 'primer',
    subCategory: 'premium',
    description: 'Premium water-based primer',
    coverage: {
      squareFeetPerLiter: 120,
      squareMetersPerLiter: 11.15
    },
    price: 400,
    unit: 'liter'
  },
  {
    productId: 'PRIMER-002',
    productName: 'Xyz Premium Primer (Solvent-based)',
    category: 'primer',
    subCategory: 'premium',
    description: 'Premium solvent-based primer',
    coverage: {
      squareFeetPerLiter: 120,
      squareMetersPerLiter: 11.15
    },
    price: 450,
    unit: 'liter'
  },
  {
    productId: 'PRIMER-003',
    productName: 'Xyz Perma Damp Protect Interior',
    category: 'primer',
    subCategory: 'damp-protect',
    description: 'Damp protection primer for interior - recommended for efflorescence and fungal growth',
    coverage: {
      squareFeetPerLiter: 100,
      squareMetersPerLiter: 9.29
    },
    applicableConditions: [
      { condition: 'dampness', minSeverity: 0, maxSeverity: 100 },
      { condition: 'moisture', minSeverity: 0, maxSeverity: 100 },
      { condition: 'algaeFungal', minSeverity: 0, maxSeverity: 100 }
    ],
    price: 550,
    unit: 'liter'
  },
  {
    productId: 'PRIMER-004',
    productName: 'Excel Alkali Primer',
    category: 'primer',
    subCategory: 'alkali',
    description: 'Alkali resistant primer',
    coverage: {
      squareFeetPerLiter: 120,
      squareMetersPerLiter: 11.15
    },
    applicableConditions: [
      { condition: 'algaeFungal', minSeverity: 0, maxSeverity: 100 }
    ],
    price: 500,
    unit: 'liter'
  },
  {
    productId: 'PRIMER-005',
    productName: 'Damp Lock',
    category: 'primer',
    subCategory: 'damp-lock',
    description: 'Advanced damp lock primer',
    coverage: {
      squareFeetPerLiter: 100,
      squareMetersPerLiter: 9.29
    },
    applicableConditions: [
      { condition: 'dampness', minSeverity: 6, maxSeverity: 100 },
      { condition: 'seepage', minSeverity: 0, maxSeverity: 100 }
    ],
    price: 650,
    unit: 'liter'
  },
  {
    productId: 'PRIMER-006',
    productName: 'Crystal Seal',
    category: 'primer',
    subCategory: 'crystal-seal',
    description: 'Crystalline seal primer',
    coverage: {
      squareFeetPerLiter: 100,
      squareMetersPerLiter: 9.29
    },
    applicableConditions: [
      { condition: 'seepage', minSeverity: 0, maxSeverity: 100 },
      { condition: 'dampness', minSeverity: 6, maxSeverity: 100 }
    ],
    price: 700,
    unit: 'liter'
  },
  
  // Topcoat Products
  {
    productId: 'TOPCOAT-001',
    productName: 'Luxury Interior Emulsion',
    category: 'topcoat',
    subCategory: 'luxury',
    description: 'Premium luxury interior emulsion paint',
    coverage: {
      squareFeetPerLiter: 120,
      squareMetersPerLiter: 11.15
    },
    price: 800,
    unit: 'liter'
  },
  {
    productId: 'TOPCOAT-002',
    productName: 'Premium Interior Emulsion',
    category: 'topcoat',
    subCategory: 'premium',
    description: 'High-quality premium interior emulsion',
    coverage: {
      squareFeetPerLiter: 120,
      squareMetersPerLiter: 11.15
    },
    price: 650,
    unit: 'liter'
  },
  {
    productId: 'TOPCOAT-003',
    productName: 'Deluxe Interior Paint',
    category: 'topcoat',
    subCategory: 'luxury',
    description: 'Deluxe grade interior paint',
    coverage: {
      squareFeetPerLiter: 120,
      squareMetersPerLiter: 11.15
    },
    price: 900,
    unit: 'liter'
  },
  {
    productId: 'TOPCOAT-004',
    productName: 'Ultra Premium Emulsion',
    category: 'topcoat',
    subCategory: 'premium',
    description: 'Ultra premium emulsion paint',
    coverage: {
      squareFeetPerLiter: 120,
      squareMetersPerLiter: 11.15
    },
    price: 750,
    unit: 'liter'
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/surface_analysis_ai');
    console.log('Connected to MongoDB');
    
    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');
    
    // Insert products
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding products:', error);
    process.exit(1);
  }
}

seedProducts();

