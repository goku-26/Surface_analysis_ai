import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { surfaceAnalysisAPI } from '../services/api';
import './SurfaceAnalysis.css';

function SurfaceAnalysis() {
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
      const response = await surfaceAnalysisAPI.analyzeSurface(image);
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze surface');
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

  return (
    <div className="surface-analysis">
      <div className="card">
        <h1 className="card-title">Surface Area Measurement</h1>
        <p className="card-description">
          Upload an image of a wall or surface to measure the paintable area. 
          The system will identify usable areas and separate paintable surfaces from non-paintable surfaces.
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
            {loading ? 'Analyzing...' : 'Analyze Surface'}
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
            
            <div className="result-grid">
              <div className="result-item">
                <div className="result-label">Total Surface Area</div>
                <div className="result-value">
                  {result.surfaceArea.squareFeet.toFixed(2)} sq ft
                  <br />
                  {result.surfaceArea.squareMeters.toFixed(2)} sq m
                </div>
              </div>

              <div className="result-item">
                <div className="result-label">Paintable Area</div>
                <div className="result-value">
                  {result.paintableArea.squareFeet.toFixed(2)} sq ft
                  <br />
                  {result.paintableArea.squareMeters.toFixed(2)} sq m
                </div>
              </div>

              <div className="result-item">
                <div className="result-label">Non-Paintable Area</div>
                <div className="result-value">
                  {result.nonPaintableArea.squareFeet.toFixed(2)} sq ft
                  <br />
                  {result.nonPaintableArea.squareMeters.toFixed(2)} sq m
                </div>
              </div>
            </div>

            <div className="detected-surfaces">
              <h3>Detected Surfaces</h3>
              <div className="surfaces-list">
                <div className="surface-item">
                  <span className="surface-name">Walls:</span>
                  <span className="surface-value">
                    {result.detectedSurfaces.walls.area.toFixed(2)} sq ft 
                    ({result.detectedSurfaces.walls.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="surface-item">
                  <span className="surface-name">Glass:</span>
                  <span className="surface-value">
                    {result.detectedSurfaces.glass.area.toFixed(2)} sq ft 
                    ({result.detectedSurfaces.glass.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="surface-item">
                  <span className="surface-name">Pipes:</span>
                  <span className="surface-value">
                    {result.detectedSurfaces.pipes.area.toFixed(2)} sq ft 
                    ({result.detectedSurfaces.pipes.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="surface-item">
                  <span className="surface-name">Furniture:</span>
                  <span className="surface-value">
                    {result.detectedSurfaces.furniture.area.toFixed(2)} sq ft 
                    ({result.detectedSurfaces.furniture.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="surface-item">
                  <span className="surface-name">Other:</span>
                  <span className="surface-value">
                    {result.detectedSurfaces.other.area.toFixed(2)} sq ft 
                    ({result.detectedSurfaces.other.percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {loading && <div className="loading">Analyzing image... Please wait.</div>}
      </div>
    </div>
  );
}

export default SurfaceAnalysis;

