import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Surface Analysis API
export const surfaceAnalysisAPI = {
  analyzeSurface: async (imageFile, userId) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('userId', userId || 'default-user');
    
    const response = await api.post('/surface/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getAnalysis: async (analysisId) => {
    const response = await api.get(`/surface/${analysisId}`);
    return response.data;
  },
  
  getUserAnalyses: async (userId) => {
    const response = await api.get(`/surface/user/${userId}`);
    return response.data;
  },
};

// Product Recommendation API
export const productAPI = {
  getProducts: async (category) => {
    const params = category ? { category } : {};
    const response = await api.get('/product', { params });
    return response.data;
  },
  
  getProduct: async (productId) => {
    const response = await api.get(`/product/${productId}`);
    return response.data;
  },
};

// Condition Analysis API
export const conditionAnalysisAPI = {
  completeAnalysis: async (imageFile, userId) => {
    const formData = new FormData();
    formData.append('image', imageFile);
    formData.append('userId', userId || 'default-user');
    
    const response = await api.post('/analysis/complete', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getConditionAnalysis: async (analysisId) => {
    const response = await api.get(`/analysis/condition/${analysisId}`);
    return response.data;
  },
};

// Shade Recommendation API
export const shadeAPI = {
  getRecommendations: async (colorFamily, mood, inspirationImage, userId) => {
    const formData = new FormData();
    formData.append('colorFamily', colorFamily);
    if (mood) formData.append('mood', mood);
    if (inspirationImage) formData.append('inspirationImage', inspirationImage);
    if (userId) formData.append('userId', userId);
    
    const response = await api.post('/shade/recommend', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  visualizeShade: async (roomImage, shadeCode, shadeHex, recommendationId) => {
    const formData = new FormData();
    formData.append('roomImage', roomImage);
    formData.append('shadeCode', shadeCode);
    formData.append('shadeHex', shadeHex);
    if (recommendationId) formData.append('recommendationId', recommendationId);
    
    const response = await api.post('/shade/visualize', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  
  getRecommendation: async (recommendationId) => {
    const response = await api.get(`/shade/${recommendationId}`);
    return response.data;
  },
};

export default api;

