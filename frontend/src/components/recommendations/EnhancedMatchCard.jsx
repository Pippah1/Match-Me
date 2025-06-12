import React from 'react';
import { useNavigate } from 'react-router-dom';
import MatchQualityIndicator from './MatchQualityIndicator';
import CompatibilityMetrics from './CompatibilityMetrics';
import recommendationService from '../service/recommendationService';
import './EnhancedMatchCard.css';

/**
 * Enhanced match card showing detailed recommendation information
 * 
 * @param {Object} props Component props
 * @param {Object} props.match The match data
 * @param {Function} props.onDismiss Optional callback when a match is dismissed
 * @returns {JSX.Element} Enhanced match card component
 */
const EnhancedMatchCard = ({ match, onDismiss }) => {
  const navigate = useNavigate();
  
  const handleDismiss = async (e) => {
    e.stopPropagation();
    try {
      await recommendationService.dismissRecommendation(match.id);
      if (onDismiss) {
        onDismiss(match.id);
      }
    } catch (error) {
      console.error('Error dismissing recommendation:', error);
    }
  };
  
  const handleViewProfile = () => {
    navigate(`/profile/${match.id}`);
  };
  
  return (
    <div className="enhanced-match-card" onClick={handleViewProfile}>
      <div className="match-card-header">
        <div className="match-image-container">
          <img 
            src={match.profileImage || '/default-profile.jpg'} 
            alt={match.username}
            className="match-image" 
          />
        </div>
        <div className="match-quality-container">
          <MatchQualityIndicator score={match.matchScore} size="md" />
        </div>
      </div>
      
      <div className="match-card-body">
        <h3 className="match-username">{match.username}</h3>
        
        <CompatibilityMetrics 
          commonInterestsCount={match.commonInterestsCount}
          distanceKm={match.distanceKm}
        />
      </div>
      
      <div className="match-card-actions">
        <button className="view-profile-btn" onClick={handleViewProfile}>
          View Profile
        </button>
        <button className="dismiss-btn" onClick={handleDismiss}>
          <i className="fas fa-times"></i>
        </button>
      </div>
    </div>
  );
};

export default EnhancedMatchCard;
