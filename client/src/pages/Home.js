import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <div className="home">
      <div className="hero-section">
        <h1>AI-Powered Surface Analysis</h1>
        <p className="hero-subtitle">
          Transform your site visits with intelligent surface analysis, 
          product recommendations, and shade visualization
        </p>
      </div>
      
      <div className="features-grid">
        <div className="feature-card">
          <div className="feature-icon">📐</div>
          <h2>Surface Area Measurement</h2>
          <p>
            Accurately detect and measure paintable surfaces from images. 
            Get precise area calculations in square feet and square meters.
          </p>
          <Link to="/surface-analysis" className="feature-link">
            Try Surface Analysis →
          </Link>
        </div>
        
        <div className="feature-card">
          <div className="feature-icon">🔍</div>
          <h2>Condition-Based Recommendations</h2>
          <p>
            Analyze surface conditions and get intelligent product recommendations 
            based on detected defects and severity levels.
          </p>
          <Link to="/product-recommendation" className="feature-link">
            Get Recommendations →
          </Link>
        </div>
        
        <div className="feature-card">
          <div className="feature-icon">🎨</div>
          <h2>Shade Visualization</h2>
          <p>
            Get personalized shade recommendations and visualize them on your 
            room images before making a purchase decision.
          </p>
          <Link to="/shade-recommendation" className="feature-link">
            Explore Shades →
          </Link>
        </div>
      </div>
      
      <div className="info-section">
        <h2>How It Works</h2>
        <div className="steps">
          <div className="step">
            <div className="step-number">1</div>
            <h3>Upload Image</h3>
            <p>Capture or upload an image of the surface you want to analyze</p>
          </div>
          <div className="step">
            <div className="step-number">2</div>
            <h3>AI Analysis</h3>
            <p>Our AI analyzes the image to detect surfaces and conditions</p>
          </div>
          <div className="step">
            <div className="step-number">3</div>
            <h3>Get Results</h3>
            <p>Receive detailed analysis, recommendations, and visualizations</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;

