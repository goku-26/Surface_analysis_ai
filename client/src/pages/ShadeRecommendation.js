import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { shadeAPI } from '../services/api';
import './ShadeRecommendation.css';

function ShadeRecommendation() {
  const [colorFamily, setColorFamily] = useState('warm');
  const [mood, setMood] = useState('');
  const [inspirationImage, setInspirationImage] = useState(null);
  const [inspirationPreview, setInspirationPreview] = useState(null);
  const [roomImage, setRoomImage] = useState(null);
  const [roomPreview, setRoomPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [selectedShade, setSelectedShade] = useState(null);
  const [visualization, setVisualization] = useState(null);
  const [error, setError] = useState(null);
  const [recommendationId, setRecommendationId] = useState(null);
  const [shadePreviews, setShadePreviews] = useState({}); // Store preview images for each shade
  const [generatingPreviews, setGeneratingPreviews] = useState(false);

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      // Clean up room preview
      if (roomPreview && roomPreview.startsWith('blob:')) {
        URL.revokeObjectURL(roomPreview);
      }
      // Clean up inspiration preview
      if (inspirationPreview && inspirationPreview.startsWith('blob:')) {
        URL.revokeObjectURL(inspirationPreview);
      }
      // Clean up shade previews
      Object.values(shadePreviews).forEach(url => {
        if (url && url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  const onDropInspiration = (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setInspirationImage(file);
      setInspirationPreview(URL.createObjectURL(file));
    }
  };

  const onDropRoom = (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      // Clean up old preview URLs
      Object.values(shadePreviews).forEach(url => {
        if (url.startsWith('blob:')) {
          URL.revokeObjectURL(url);
        }
      });
      
      setRoomImage(file);
      const newPreview = URL.createObjectURL(file);
      setRoomPreview(newPreview);
      setVisualization(null);
      setShadePreviews({}); // Clear previous previews when new image is uploaded
      
      // If recommendations already exist, regenerate previews with new image
      if (recommendations && recommendations.shades && recommendations.shades.length > 0) {
        // Use the fresh room image file to generate previews
        generateShadePreviews(recommendations.shades, file);
      }
    }
  };

  // Function to apply shade color to room image using canvas (client-side \"AI\" recoloring)
  const applyShadeToImage = (imageFile, shadeHex, shadeName) => {
    return new Promise((resolve, reject) => {
      try {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();

          img.onload = () => {
            try {
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');

              // Limit canvas size for performance (max 1200px width)
              const maxWidth = 1200;
              const scale = img.width > maxWidth ? maxWidth / img.width : 1;
              canvas.width = img.width * scale;
              canvas.height = img.height * scale;

              // Draw the original image scaled
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

              // Convert hex to RGB
              const hex = shadeHex.replace('#', '');
              const r = parseInt(hex.substring(0, 2), 16);
              const g = parseInt(hex.substring(2, 4), 16);
              const b = parseInt(hex.substring(4, 6), 16);

              // Get image data
              const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
              const data = imageData.data;

              // Apply color overlay to walls
              for (let i = 0; i < data.length; i += 4) {
                const pixelR = data[i];
                const pixelG = data[i + 1];
                const pixelB = data[i + 2];
                const alpha = data[i + 3];

                if (alpha < 128) continue;

                const brightness = (pixelR + pixelG + pixelB) / 3;
                const max = Math.max(pixelR, pixelG, pixelB);
                const min = Math.min(pixelR, pixelG, pixelB);
                const saturation = max === 0 ? 0 : (max - min) / max;

                const isWallLike = brightness >= 80 && brightness <= 250 && saturation < 0.4;

                if (isWallLike) {
                  const brightnessFactor = (brightness - 80) / 170;
                  const blendFactor = 0.5 + (brightnessFactor * 0.3);

                  data[i] = Math.min(255, Math.max(0, pixelR * (1 - blendFactor) + r * blendFactor));
                  data[i + 1] = Math.min(255, Math.max(0, pixelG * (1 - blendFactor) + g * blendFactor));
                  data[i + 2] = Math.min(255, Math.max(0, pixelB * (1 - blendFactor) + b * blendFactor));
                }
              }

              ctx.putImageData(imageData, 0, 0);

              canvas.toBlob((blob) => {
                if (blob) {
                  const previewUrl = URL.createObjectURL(blob);
                  resolve(previewUrl);
                } else {
                  reject(new Error('Failed to create blob'));
                }
              }, 'image/jpeg', 0.85);
            } catch (error) {
              reject(error);
            }
          };

          img.onerror = () => reject(new Error('Failed to load image data URL'));
          img.src = reader.result;
        };

        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(imageFile);
      } catch (e) {
        reject(e);
      }
    });
  };

  // Generate previews for all recommended shades
  const generateShadePreviews = async (shades, roomImageFile) => {
    if (!roomImageFile || !shades || shades.length === 0) return;
    
    setGeneratingPreviews(true);
    const previews = {};
    
    try {
      // Generate previews for first 8 shades (to avoid performance issues but cover more colors)
      const shadesToPreview = shades.slice(0, 8);
      
      for (const shade of shadesToPreview) {
        try {
          const previewUrl = await applyShadeToImage(roomImageFile, shade.hex, shade.shadeName);
          previews[shade.shadeCode] = previewUrl;
        } catch (err) {
          console.error(`Failed to generate preview for ${shade.shadeName}:`, err);
        }
      }
      
      setShadePreviews(previews);
    } catch (err) {
      console.error('Error generating shade previews:', err);
    } finally {
      setGeneratingPreviews(false);
    }
  };

  const { getRootProps: getInspirationRootProps, getInputProps: getInspirationInputProps, isDragActive: isInspirationDragActive } = useDropzone({
    onDrop: onDropInspiration,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    maxFiles: 1
  });

  const { getRootProps: getRoomRootProps, getInputProps: getRoomInputProps, isDragActive: isRoomDragActive } = useDropzone({
    onDrop: onDropRoom,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif']
    },
    maxFiles: 1
  });

  const handleGetRecommendations = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await shadeAPI.getRecommendations(
        colorFamily,
        mood,
        inspirationImage,
        'default-user'
      );
      const recommendationsData = {
        shades: response.data.recommendedShades,
        trendingCombinations: response.data.trendingCombinations || [],
        woodFinishTones: response.data.woodFinishTones || null
      };
      setRecommendations(recommendationsData);
      setRecommendationId(response.data.recommendationId);
      
      // Automatically generate previews if room image is uploaded
      if (roomImage && recommendationsData.shades.length > 0) {
        generateShadePreviews(recommendationsData.shades, roomImage);
      }
      
      if (response.data.dominantShades && response.data.dominantShades.length > 0) {
        console.log('Extracted dominant shades:', response.data.dominantShades);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to get shade recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleVisualize = async (shade) => {
    if (!roomImage) {
      setError('Please upload a room image first');
      return;
    }

    setLoading(true);
    setError(null);
    setSelectedShade(shade);

    try {
      const response = await shadeAPI.visualizeShade(
        roomImage,
        shade.shadeCode,
        shade.hex,
        recommendationId
      );
      setVisualization(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to visualize shade');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    // Clean up preview URLs to prevent memory leaks
    Object.values(shadePreviews).forEach(url => {
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
      }
    });
    
    setInspirationImage(null);
    setInspirationPreview(null);
    setRoomImage(null);
    setRoomPreview(null);
    setRecommendations(null);
    setSelectedShade(null);
    setVisualization(null);
    setError(null);
    setRecommendationId(null);
    setShadePreviews({});
  };

  return (
    <div className="shade-recommendation">
      <div className="card">
        <h1 className="card-title">Shade Recommendation & Visualization</h1>
        <p className="card-description">
          Get personalized shade recommendations based on your preferences and visualize them 
          on your room images before making a purchase decision.
        </p>

        {error && <div className="error">{error}</div>}

        <div className="preferences-section">
          <h3>Preferences</h3>
          <div className="preferences-grid">
            <div className="input-group">
              <label>Color Family</label>
              <select value={colorFamily} onChange={(e) => setColorFamily(e.target.value)}>
                <option value="warm">Warm</option>
                <option value="cool">Cool</option>
                <option value="neutral">Neutral</option>
                <option value="bold">Bold</option>
              </select>
            </div>

            <div className="input-group">
              <label>Mood (Optional)</label>
              <select value={mood} onChange={(e) => setMood(e.target.value)}>
                <option value="">None</option>
                <option value="calm">Calm</option>
                <option value="vibrant">Vibrant</option>
                <option value="natural">Natural</option>
                <option value="luxury">Luxury</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label>Room Image (Upload to preview shades)</label>
            <p className="input-hint">Upload a room image to see how recommended shades will look on your walls</p>
            <div
              {...getRoomRootProps()}
              className={`upload-area ${isRoomDragActive ? 'dragover' : ''}`}
            >
              <input {...getRoomInputProps()} />
              {roomPreview ? (
                <div className="image-preview-container">
                  <img src={roomPreview} alt="Room Preview" className="image-preview" />
                  <button onClick={(e) => { e.stopPropagation(); setRoomImage(null); setRoomPreview(null); setVisualization(null); setShadePreviews({}); }} className="btn btn-secondary">
                    Remove Image
                  </button>
                </div>
              ) : (
                <div>
                  <p className="upload-text">
                    {isRoomDragActive
                      ? 'Drop the room image here...'
                      : 'Drag & drop a room image here, or click to select'}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="input-group">
            <label>Inspiration Image (Optional)</label>
            <p className="input-hint">Upload furniture, décor, or reference room images to extract dominant shades</p>
            <div
              {...getInspirationRootProps()}
              className={`upload-area small ${isInspirationDragActive ? 'dragover' : ''}`}
            >
              <input {...getInspirationInputProps()} />
              {inspirationPreview ? (
                <div className="image-preview-container">
                  <img src={inspirationPreview} alt="Inspiration Preview" className="image-preview small" />
                  <button onClick={(e) => { e.stopPropagation(); setInspirationImage(null); setInspirationPreview(null); }} className="btn btn-secondary">
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <p className="upload-text">Drop inspiration image or click to select</p>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={handleGetRecommendations}
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? 'Getting Recommendations...' : 'Get Shade Recommendations'}
          </button>
        </div>

        {recommendations && recommendations.shades && (
          <div className="recommendations-section">
            <h3>Recommended Shades</h3>
            {generatingPreviews && (
              <div className="preview-loading">
                <p>Generating previews on your room image...</p>
              </div>
            )}
            <div className="shade-grid">
              {recommendations.shades.map((shade, index) => (
                <div
                  key={index}
                  className={`shade-card ${selectedShade?.shadeCode === shade.shadeCode ? 'selected' : ''}`}
                  onClick={() => setSelectedShade(shade)}
                >
                  {roomPreview && shadePreviews[shade.shadeCode] ? (
                    <div className="shade-preview-with-image">
                      <img 
                        src={shadePreviews[shade.shadeCode]} 
                        alt={`${shade.shadeName} preview`}
                        className="shade-preview-image"
                      />
                      <div className="shade-overlay">
                        <div
                          className="shade-color-indicator"
                          style={{ backgroundColor: shade.hex }}
                        ></div>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="shade-preview"
                      style={{ backgroundColor: shade.hex }}
                    ></div>
                  )}
                  <div className="shade-name">{shade.shadeName}</div>
                  <div className="shade-code">{shade.shadeCode}</div>
                  {shade.description && (
                    <div className="shade-description">{shade.description}</div>
                  )}
                  {shade.woodFinishMatch && (
                    <div className="wood-finish-match">Matches: {shade.woodFinishMatch}</div>
                  )}
                  {roomPreview && !shadePreviews[shade.shadeCode] && index < 8 && (
                    <div className="preview-pending">Preview generating...</div>
                  )}
                </div>
              ))}
            </div>

            {/* Trending Combinations */}
            {recommendations.trendingCombinations && recommendations.trendingCombinations.length > 0 && (
              <div className="trending-combinations-section">
                <h3>Trending Shade Combinations</h3>
                <div className="combinations-grid">
                  {recommendations.trendingCombinations.map((combo, index) => (
                    <div key={index} className="combination-card">
                      <div className="combination-header">
                        <h4>{combo.description}</h4>
                      </div>
                      <div className="combination-shades">
                        <div className="combination-shade">
                          <div
                            className="shade-preview small"
                            style={{ backgroundColor: combo.primary.hex }}
                          ></div>
                          <div className="shade-info">
                            <div className="shade-name">{combo.primary.shadeName}</div>
                            <div className="shade-label">Primary</div>
                          </div>
                        </div>
                        <div className="combination-plus">+</div>
                        <div className="combination-shade">
                          <div
                            className="shade-preview small"
                            style={{ backgroundColor: combo.accent.hex }}
                          ></div>
                          <div className="shade-info">
                            <div className="shade-name">{combo.accent.shadeName}</div>
                            <div className="shade-label">Accent</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Wood Finish Tones */}
            {recommendations.woodFinishTones && (
              <div className="wood-finish-section">
                <h3>Matching Wood Finish Tones</h3>
                {recommendations.woodFinishTones.matchedFinishes && recommendations.woodFinishTones.matchedFinishes.length > 0 && (
                  <div className="matched-finishes">
                    <h4>Matched with Recommended Shades</h4>
                    <div className="wood-finish-grid">
                      {recommendations.woodFinishTones.matchedFinishes.map((finish, index) => (
                        <div key={index} className="wood-finish-card">
                          <div className="shade-preview" style={{ backgroundColor: finish.shadeHex }}></div>
                          <div className="wood-finish-name">{finish.woodFinish}</div>
                          <div className="shade-match">{finish.shadeName}</div>
                          <div className="compatibility">{finish.compatibility} Compatibility</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {recommendations.woodFinishTones.popularFinishes && recommendations.woodFinishTones.popularFinishes.length > 0 && (
                  <div className="popular-finishes">
                    <h4>Popular Wood Finish Tones</h4>
                    <div className="wood-finish-grid">
                      {recommendations.woodFinishTones.popularFinishes.map((finish, index) => (
                        <div key={index} className="wood-finish-card">
                          <div className="shade-preview" style={{ backgroundColor: finish.hex }}></div>
                          <div className="wood-finish-name">{finish.name}</div>
                          <div className="wood-finish-description">{finish.description}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {selectedShade && roomPreview && shadePreviews[selectedShade.shadeCode] && (
          <div className="visualization-section">
            <h3>Detailed Preview: {selectedShade.shadeName}</h3>
            <div className="visualization-result">
              <div className="visualization-comparison">
                <div className="comparison-item">
                  <h5>Original Room</h5>
                  <img src={roomPreview} alt="Original" className="comparison-image" />
                </div>
                <div className="comparison-item">
                  <h5>With {selectedShade.shadeName}</h5>
                  <img src={shadePreviews[selectedShade.shadeCode]} alt="Visualized" className="comparison-image" />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="action-buttons">
          <button onClick={handleReset} className="btn btn-secondary">
            Reset All
          </button>
        </div>
      </div>
    </div>
  );
}

export default ShadeRecommendation;