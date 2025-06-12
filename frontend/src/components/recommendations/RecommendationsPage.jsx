import React, { useState, useEffect } from 'react';
import EnhancedMatchCard from './EnhancedMatchCard';
import recommendationService from '../service/recommendationService';
import './RecommendationsPage.css';

/**
 * Page component for displaying enhanced recommendations
 * 
 * @returns {JSX.Element} Recommendations page component
 */
const RecommendationsPage = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    // Fetch detailed recommendations when component mounts
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        const data = await recommendationService.getDetailedRecommendations();
        setMatches(data);
      } catch (err) {
        console.error('Error fetching recommendations:', err);
        setError('Failed to load recommendations. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchRecommendations();
  }, []);
  
  const handleDismiss = (id) => {
    // Remove the dismissed match from the list
    setMatches(prevMatches => prevMatches.filter(match => match.id !== id));
  };
  
  // Render loading state
  if (loading) {
    return (
      <div className="recommendations-container">
        <h1>Finding Your Matches</h1>
        <div className="loading-spinner"></div>
        <p className="loading-text">Analyzing compatibility...</p>
      </div>
    );
  }
  
  // Render error state
  if (error) {
    return (
      <div className="recommendations-container error-container">
        <h1>Oops!</h1>
        <p className="error-message">{error}</p>
        <button 
          className="retry-button"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }
  
  // Render empty state
  if (matches.length === 0) {
    return (
      <div className="recommendations-container empty-container">
        <h1>No Matches Found</h1>
        <p className="empty-message">
          We couldn't find any matches for you at the moment.
          Try adjusting your preferences or check back later.
        </p>
      </div>
    );
  }
  
  // Render recommendations
  return (
    <div className="recommendations-container">
      <h1>Your Top Matches</h1>
      <p className="recommendations-subtitle">
        We found {matches.length} matches based on your preferences and compatibility
      </p>
      
      <div className="recommendations-grid">
        {matches.map(match => (
          <EnhancedMatchCard 
            key={match.id}
            match={match}
            onDismiss={handleDismiss}
          />
        ))}
      </div>
    </div>
  );
};

export default RecommendationsPage;
