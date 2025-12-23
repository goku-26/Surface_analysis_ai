import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import SurfaceAnalysis from './pages/SurfaceAnalysis';
import ProductRecommendation from './pages/ProductRecommendation';
import ShadeRecommendation from './pages/ShadeRecommendation';
import Home from './pages/Home';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <Link to="/" className="nav-logo">
              Surface Analysis AI
            </Link>
            <div className="nav-menu">
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/surface-analysis" className="nav-link">Surface Analysis</Link>
              <Link to="/product-recommendation" className="nav-link">Product Recommendation</Link>
              <Link to="/shade-recommendation" className="nav-link">Shade Recommendation</Link>
            </div>
          </div>
        </nav>
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/surface-analysis" element={<SurfaceAnalysis />} />
            <Route path="/product-recommendation" element={<ProductRecommendation />} />
            <Route path="/shade-recommendation" element={<ShadeRecommendation />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

