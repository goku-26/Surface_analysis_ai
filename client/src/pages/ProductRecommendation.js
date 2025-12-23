import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { conditionAnalysisAPI, productAPI } from '../services/api';
import './ProductRecommendation.css';

function ProductRecommendation() {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const onDrop = (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    maxFiles: 1
  });

  const handleAnalyze = async () => {
    if (!image) {
      setError('Please upload an image first');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await conditionAnalysisAPI.completeAnalysis(image);
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze conditions');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setImage(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
  };

  const getSeverityLevel = (severity) => {
    if (severity >= 0 && severity <= 5) return 'Low (0-5%)';
    if (severity >= 6 && severity <= 10) return 'Moderate (6-10%)';
    if (severity >= 11 && severity <= 25) return 'High (11-25%)';
    return 'Very High (>25%)';
  };

  return (
    <div className="product-recommendation">
      <div className="card">
        <h1 className="card-title">Condition-Based Product Recommendation</h1>
        <p className="card-description">
          Upload an image to analyze surface conditions and get intelligent product recommendations 
          based on detected defects and severity levels.
        </p>

        {error && <div className="error">{error}</div>}

        <div className="upload-section">
          <div
            {...getRootProps()}
            className={`upload-area ${isDragActive ? 'dragover' : ''}`}
          >
            <input {...getInputProps()} />
            {imagePreview ? (
              <div className="image-preview-container">
                <img src={imagePreview} alt="Preview" className="image-preview" />
                <button onClick={(e) => { e.stopPropagation(); handleReset(); }} className="btn btn-secondary">
                  Remove Image
                </button>
              </div>
            ) : (
              <div>
                <p className="upload-text">
                  {isDragActive
                    ? 'Drop the image here...'
                    : 'Drag & drop an image here, or click to select'}
                </p>
                <p className="upload-hint">Supports: JPEG, PNG, GIF</p>
              </div>
            )}
          </div>
        </div>

        <div className="action-buttons">
          <button
            onClick={handleAnalyze}
            disabled={!image || loading}
            className="btn btn-primary"
          >
            {loading ? 'Analyzing...' : 'Analyze Conditions & Get Recommendations'}
          </button>
          {image && (
            <button onClick={handleReset} className="btn btn-secondary">
              Reset
            </button>
          )}
        </div>

        {result && (
          <div className="result-section">
            <h2>Analysis Results</h2>

            {/* Surface Analysis Summary */}
            {result.surfaceAnalysis && (
              <div className="summary-section">
                <h3>Surface Area</h3>
                <div className="summary-grid">
                  <div className="summary-item">
                    <span className="summary-label">Paintable Area:</span>
                    <span className="summary-value">
                      {result.surfaceAnalysis.paintableArea.squareFeet.toFixed(2)} sq ft
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Detected Conditions */}
            <div className="conditions-section">
              <h3>Detected Conditions</h3>
              <div className="conditions-grid">
                {result.conditionAnalysis.detectedConditions.cracks.detected && (
                  <div className="condition-item">
                    <span className="condition-name">Cracks</span>
                    <span className="condition-severity">
                      {result.conditionAnalysis.detectedConditions.cracks.severity}% - {getSeverityLevel(result.conditionAnalysis.detectedConditions.cracks.severity)}
                    </span>
                  </div>
                )}
                {result.conditionAnalysis.detectedConditions.dampness.detected && (
                  <div className="condition-item">
                    <span className="condition-name">Dampness</span>
                    <span className="condition-severity">
                      {result.conditionAnalysis.detectedConditions.dampness.severity}% - {getSeverityLevel(result.conditionAnalysis.detectedConditions.dampness.severity)}
                    </span>
                  </div>
                )}
                {result.conditionAnalysis.detectedConditions.seepage.detected && (
                  <div className="condition-item">
                    <span className="condition-name">Seepage</span>
                    <span className="condition-severity">
                      {result.conditionAnalysis.detectedConditions.seepage.severity}% - {getSeverityLevel(result.conditionAnalysis.detectedConditions.seepage.severity)}
                    </span>
                  </div>
                )}
                {result.conditionAnalysis.detectedConditions.moisture.detected && (
                  <div className="condition-item">
                    <span className="condition-name">Moisture</span>
                    <span className="condition-severity">
                      {result.conditionAnalysis.detectedConditions.moisture.severity}% - {getSeverityLevel(result.conditionAnalysis.detectedConditions.moisture.severity)}
                    </span>
                  </div>
                )}
                {result.conditionAnalysis.detectedConditions.algaeFungal.detected && (
                  <div className="condition-item">
                    <span className="condition-name">Algae/Fungal Growth</span>
                    <span className="condition-severity">
                      {result.conditionAnalysis.detectedConditions.algaeFungal.severity}% - {getSeverityLevel(result.conditionAnalysis.detectedConditions.algaeFungal.severity)}
                      {result.conditionAnalysis.detectedConditions.algaeFungal.hasEfflorescence && ' (with Efflorescence)'}
                    </span>
                  </div>
                )}
              </div>
              <div className="overall-severity">
                <strong>Overall Severity: {result.conditionAnalysis.overallSeverity}% - {getSeverityLevel(result.conditionAnalysis.overallSeverity)}</strong>
              </div>
            </div>

            {/* Product Recommendations */}
            <div className="products-section">
              <h3>Recommended Products</h3>
              
              {/* Show severity-based recommendation logic for Efflorescence */}
              {result.conditionAnalysis.detectedConditions.algaeFungal?.detected && (
                <div className="severity-recommendation-info">
                  <h4>Severity-Based Recommendation Logic</h4>
                  <div className="severity-info-card">
                    <div className="severity-range">
                      <strong>Severity: {result.conditionAnalysis.detectedConditions.algaeFungal.severity}%</strong>
                      {result.conditionAnalysis.detectedConditions.algaeFungal.hasEfflorescence && (
                        <span className="efflorescence-badge">With Efflorescence</span>
                      )}
                    </div>
                    <div className="recommendation-rule">
                      {result.conditionAnalysis.detectedConditions.algaeFungal.severity >= 0 && 
                       result.conditionAnalysis.detectedConditions.algaeFungal.severity <= 5 && (
                        <p><strong>0-5%:</strong> Damp Protect Interior + WP Putty</p>
                      )}
                      {result.conditionAnalysis.detectedConditions.algaeFungal.severity >= 6 && 
                       result.conditionAnalysis.detectedConditions.algaeFungal.severity <= 10 && (
                        <p><strong>6-10%:</strong> Damp Protect Interior + Crystal Seal <strong>OR</strong> Damp Lock + Damp Protect Interior</p>
                      )}
                      {result.conditionAnalysis.detectedConditions.algaeFungal.severity >= 11 && 
                       result.conditionAnalysis.detectedConditions.algaeFungal.severity <= 25 && (
                        <p><strong>11-25%:</strong> Damp Lock + Crystal Seal <strong>OR</strong> Damp Lock + Damp Protect Interior</p>
                      )}
                      {result.conditionAnalysis.detectedConditions.algaeFungal.severity > 25 && (
                        <>
                          {result.conditionAnalysis.detectedConditions.algaeFungal.hasEfflorescence ? (
                            <p><strong>&gt;25% with efflorescence:</strong> Super 2K on brick wall + Crystal Seal <strong>OR</strong> Super 2K on brick wall + Damp Protect Interior</p>
                          ) : (
                            <p><strong>&gt;25% without efflorescence:</strong> Super 2K on plaster + Crystal Seal <strong>OR</strong> Super 2K on plaster + Damp Protect Interior</p>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Suggested Putty Products (for Efflorescence) */}
              {result.conditionAnalysis.detectedConditions.algaeFungal?.detected && (
                <div className="product-category">
                  <h4>Suggested Putty Products</h4>
                  <p className="category-description">
                    Xyz Acrylic Wall Putty / Ready mix primer cum putty / Waterproofing Putty / Crystalline waterproofing Putty
                  </p>
                  <div className="product-list">
                    {result.productRecommendation.baseSolution.map((product, index) => (
                      <div key={index} className="product-card">
                        <div className="product-name">{product.productName}</div>
                        <div className="product-category-label">{product.category}</div>
                        {product.description && (
                          <div className="product-description">{product.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Base Solution (Putty / Waterproofing) - for other conditions */}
              {!result.conditionAnalysis.detectedConditions.algaeFungal?.detected && 
               result.productRecommendation.baseSolution.length > 0 && (
                <div className="product-category">
                  <h4>Base Solution (Putty / Waterproofing)</h4>
                  <div className="product-list">
                    {result.productRecommendation.baseSolution.map((product, index) => (
                      <div key={index} className="product-card">
                        <div className="product-name">{product.productName}</div>
                        <div className="product-category-label">{product.category}</div>
                        {product.description && (
                          <div className="product-description">{product.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested Primer Products (for Efflorescence) */}
              {result.conditionAnalysis.detectedConditions.algaeFungal?.detected && (
                <div className="product-category">
                  <h4>Suggested Primer Products</h4>
                  <p className="category-description">
                    Xyz Premium Primer (Water-based) / Xyz Premium Primer (Solvent-based) / Xyz Perma Damp Protect Interior / Excel Alkali Primer
                  </p>
                  <div className="product-list">
                    {result.productRecommendation.primer.map((product, index) => (
                      <div key={index} className="product-card">
                        <div className="product-name">{product.productName}</div>
                        <div className="product-category-label">{product.category}</div>
                        {product.description && (
                          <div className="product-description">{product.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Primer - for other conditions */}
              {!result.conditionAnalysis.detectedConditions.algaeFungal?.detected && 
               result.productRecommendation.primer.length > 0 && (
                <div className="product-category">
                  <h4>Primer</h4>
                  <div className="product-list">
                    {result.productRecommendation.primer.map((product, index) => (
                      <div key={index} className="product-card">
                        <div className="product-name">{product.productName}</div>
                        <div className="product-category-label">{product.category}</div>
                        {product.description && (
                          <div className="product-description">{product.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Topcoat */}
              {result.productRecommendation.topcoat.length > 0 && (
                <div className="product-category">
                  <h4>Suggested Topcoat Products</h4>
                  <p className="category-description">
                    All Luxury and Premium interior products
                  </p>
                  <div className="product-list">
                    {result.productRecommendation.topcoat.map((product, index) => (
                      <div key={index} className="product-card">
                        <div className="product-name">{product.productName}</div>
                        <div className="product-category-label">{product.category} - {product.subCategory}</div>
                        {product.description && (
                          <div className="product-description">{product.description}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Product Combination Display */}
              {result.productRecommendation.baseSolution.length > 0 && 
               result.productRecommendation.primer.length > 0 && (
                <div className="product-combinations">
                  <h4>Recommended Product Combinations</h4>
                  <div className="combinations-list">
                    {result.productRecommendation.baseSolution.slice(0, 2).map((base, baseIndex) => (
                      result.productRecommendation.primer.slice(0, 2).map((primer, primerIndex) => (
                        <div key={`${baseIndex}-${primerIndex}`} className="combination-item">
                          <div className="combination-base">
                            <span className="combination-label">Base:</span>
                            <span className="combination-product">{base.productName}</span>
                          </div>
                          <span className="combination-plus">+</span>
                          <div className="combination-primer">
                            <span className="combination-label">Primer:</span>
                            <span className="combination-product">{primer.productName}</span>
                          </div>
                          {result.productRecommendation.topcoat.length > 0 && (
                            <>
                              <span className="combination-plus">+</span>
                              <div className="combination-topcoat">
                                <span className="combination-label">Topcoat:</span>
                                <span className="combination-product">{result.productRecommendation.topcoat[0].productName}</span>
                              </div>
                            </>
                          )}
                        </div>
                      ))
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Paint Quantity */}
            {result.paintQuantity && (
              <div className="quantity-section">
                <h3>Paint Quantity Calculation</h3>
                <div className="quantity-grid">
                  <div className="quantity-item">
                    <span className="quantity-label">Total Liters Required:</span>
                    <span className="quantity-value">{result.paintQuantity.totalLiters} liters</span>
                  </div>
                  <div className="quantity-item">
                    <span className="quantity-label">Number of Units:</span>
                    <span className="quantity-value">{result.paintQuantity.units} units</span>
                  </div>
                  <div className="quantity-item">
                    <span className="quantity-label">Coverage per Liter:</span>
                    <span className="quantity-value">{result.paintQuantity.coveragePerLiter} sq ft</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {loading && <div className="loading">Analyzing conditions and generating recommendations... Please wait.</div>}
      </div>
    </div>
  );
}

export default ProductRecommendation;

