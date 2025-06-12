import React from 'react';
import './CompatibilityMetrics.css';

/**
 * A component to display detailed compatibility metrics between users
 * 
 * @param {Object} props Component props
 * @param {number} props.commonInterestsCount Number of common interests
 * @param {number} props.distanceKm Distance between users in kilometers
 * @returns {JSX.Element} The compatibility metrics component
 */
const CompatibilityMetrics = ({ commonInterestsCount, distanceKm }) => {
  return (
    <div className="compatibility-metrics">
      <div className="metric">
        <i className="metric-icon fas fa-heart"></i>
        <div className="metric-content">
          <div className="metric-label">Common Interests</div>
          <div className="metric-value">{commonInterestsCount}</div>
        </div>
      </div>
      
      <div className="metric">
        <i className="metric-icon fas fa-map-marker-alt"></i>
        <div className="metric-content">
          <div className="metric-label">Distance</div>
          <div className="metric-value">
            {distanceKm >= 0 ? `${Math.round(distanceKm)} km` : 'Unknown'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompatibilityMetrics;
