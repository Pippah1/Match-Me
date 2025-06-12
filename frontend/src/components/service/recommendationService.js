import axios from 'axios';

const API_URL = '/api/recommendations';

/**
 * Service for handling recommendation-related operations
 */
export const recommendationService = {
  /**
   * Get basic user recommendations (just IDs)
   */
  getRecommendations: async () => {
    const response = await axios.get(API_URL);
    return response.data;
  },
  
  /**
   * Get detailed recommendations with match scores and compatibility metrics
   */
  getDetailedRecommendations: async () => {
    const response = await axios.get(`${API_URL}/detailed`);
    return response.data;
  },
  
  /**
   * Dismiss a recommendation so it won't appear in future recommendations
   */
  dismissRecommendation: async (recommendationId) => {
    await axios.post(`${API_URL}/dismiss/${recommendationId}`);
  }
};

export default recommendationService;
