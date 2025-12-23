# Quick Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- MongoDB installed and running locally, or MongoDB Atlas account

## Step-by-Step Setup

### 1. Install Dependencies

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

### 2. Configure MongoDB

**Option A: Local MongoDB**
- Make sure MongoDB is running on your machine
- Default connection: `mongodb://localhost:27017/surface_analysis_ai`

**Option B: MongoDB Atlas (Cloud)**
- Create a free cluster at https://www.mongodb.com/cloud/atlas
- Get your connection string
- Update the MONGODB_URI in server/.env

### 3. Create Environment File

Create `server/.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/surface_analysis_ai
JWT_SECRET=your_random_secret_key_here
NODE_ENV=development
```

### 4. Seed the Database

Run the seed script to populate products:

```bash
cd server
node scripts/seedProducts.js
```

You should see: "Seeded X products"

### 5. Start the Application

**Option A: Run both server and client together**
```bash
# From root directory
npm run dev
```

**Option B: Run separately**

Terminal 1 (Server):
```bash
cd server
npm start
# or for development with auto-reload
npm run dev
```

Terminal 2 (Client):
```bash
cd client
npm start
```

### 6. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/api/health

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod` or check MongoDB service
- Verify connection string in `.env` file
- Check if MongoDB port (27017) is accessible

### Port Already in Use
- Change PORT in `server/.env` if 5000 is taken
- Change React port: `PORT=3001 npm start` in client directory

### Module Not Found Errors
- Delete `node_modules` and reinstall:
  ```bash
  rm -rf node_modules
  npm install
  ```

### CORS Errors
- Ensure server is running before client
- Check API URL in `client/src/services/api.js`

## Next Steps

1. Test Surface Analysis: Upload an image and analyze surface area
2. Test Product Recommendation: Upload an image for condition analysis
3. Test Shade Recommendation: Select preferences and get shade suggestions

## Production Deployment

1. Build the React app:
   ```bash
   cd client
   npm run build
   ```

2. Set NODE_ENV=production in server/.env

3. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   cd server
   pm2 start index.js
   ```

