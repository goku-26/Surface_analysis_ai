# Surface Analysis AI

An AI-powered image-based solution for surface analysis, product recommendation, and shade visualization, primarily designed for painting, waterproofing, and interior surface treatment use cases.

## Features

### 1. Image-Based Surface Area Measurement
- Accurately detect surfaces from images
- Calculate paintable/printable surface area
- Separate paintable surfaces from non-paintable surfaces (glass, pipes, furniture, etc.)
- Output in square feet and square meters

### 2. Condition-Based Product Recommendation
- Analyze surface conditions (cracks, dampness, seepage, moisture, algae/fungal growth)
- Severity-based product recommendation logic
- Automatic paint quantity calculation
- Product mapping for base solutions, primers, and topcoats

### 3. Preference-Based Shade Recommendations
- Color family selection (Warm, Cool, Neutral, Bold)
- Mood-based categories (Calm, Vibrant, Natural, Luxury)
- Inspiration image upload for shade extraction
- Visualize selected shades on room images

## Tech Stack

- **Frontend**: React.js
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **File Upload**: Multer

## Project Structure

```
surface_analysis_ai/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   └── App.js
│   └── package.json
├── server/                 # Express backend
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── services/          # Business logic services
│   ├── scripts/           # Utility scripts
│   └── index.js
└── package.json
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd surface_analysis_ai
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install server dependencies
   cd server
   npm install
   
   # Install client dependencies
   cd ../client
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the `server` directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/surface_analysis_ai
   JWT_SECRET=your_jwt_secret_key_here
   NODE_ENV=development
   ```

4. **Seed the database with products**
   ```bash
   cd server
   node scripts/seedProducts.js
   ```

5. **Start the application**
   
   From the root directory:
   ```bash
   npm run dev
   ```
   
   This will start both the server (port 5000) and client (port 3000).
   
   Or start them separately:
   ```bash
   # Terminal 1 - Start server
   cd server
   npm start
   
   # Terminal 2 - Start client
   cd client
   npm start
   ```

## API Endpoints

### Surface Analysis
- `POST /api/surface/analyze` - Analyze surface area from image
- `GET /api/surface/:analysisId` - Get analysis by ID
- `GET /api/surface/user/:userId` - Get all analyses for a user

### Product Recommendation
- `GET /api/product` - Get all products (optional: ?category=putty|primer|topcoat)
- `GET /api/product/:productId` - Get product by ID
- `POST /api/product` - Create product (admin)
- `PUT /api/product/:productId` - Update product

### Condition Analysis
- `POST /api/analysis/complete` - Complete analysis (surface + condition + products)
- `GET /api/analysis/condition/:analysisId` - Get condition analysis by ID

### Shade Recommendation
- `POST /api/shade/recommend` - Get shade recommendations
- `POST /api/shade/visualize` - Visualize shade on room image
- `GET /api/shade/:recommendationId` - Get recommendation by ID

## Usage

1. **Surface Analysis**
   - Navigate to "Surface Analysis" page
   - Upload an image of a wall or surface
   - Click "Analyze Surface" to get area measurements

2. **Product Recommendation**
   - Navigate to "Product Recommendation" page
   - Upload an image for condition analysis
   - Get recommended products based on detected conditions and severity

3. **Shade Recommendation**
   - Navigate to "Shade Recommendation" page
   - Select color family and mood preferences
   - Optionally upload an inspiration image
   - Get shade recommendations and visualize them on room images

## Development

### Server Development
```bash
cd server
npm run dev  # Uses nodemon for auto-reload
```

### Client Development
```bash
cd client
npm start  # Runs on http://localhost:3000
```

## Production Build

### Build Client
```bash
cd client
npm run build
```

### Run Production Server
```bash
cd server
NODE_ENV=production npm start
```

## Notes

- The AI analysis services are currently using mock/simulated data. In production, integrate with actual ML models for:
  - Image segmentation and surface detection
  - Condition detection (cracks, dampness, etc.)
  - Color extraction from images
  - Shade visualization on room images

- File uploads are currently stored in memory. For production, consider using cloud storage (AWS S3, Cloudinary, etc.)

## License

ISC

