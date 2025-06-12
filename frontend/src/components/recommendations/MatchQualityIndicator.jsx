import React from 'react';
import './MatchQualityIndicator.css';

/**
 * A component to visually display the match quality/score
 * 
 * @param {Object} props Component props
 * @param {number} props.score The match score (0-100)
 * @param {boolean} props.showText Whether to show the text label
 * @param {string} props.size The size of the indicator (sm, md, lg)
 * @returns {JSX.Element} The match quality indicator component
 */
const MatchQualityIndicator = ({ score, showText = true, size = 'md' }) => {
  // Determine the quality category based on the score
  const getQualityCategory = (score) => {
    if (score >= 90) return { label: 'Perfect Match', className: 'perfect' };
    if (score >= 80) return { label: 'Excellent Match', className: 'excellent' };
    if (score >= 70) return { label: 'Great Match', className: 'great' };
    if (score >= 60) return { label: 'Good Match', className: 'good' };
    if (score >= 50) return { label: 'Fair Match', className: 'fair' };
    if (score >= 40) return { label: 'Okay Match', className: 'okay' };
    return { label: 'Low Match', className: 'low' };
  };

  const { label, className } = getQualityCategory(score);
  
  // Calculate filled segments of the circle (max 5 segments)
  const segments = 5;
  const filledSegments = Math.round((score / 100) * segments);
  
  return (
    <div className={`match-quality-indicator size-${size}`}>
      <div className={`match-quality-circle ${className}`}>
        {Array.from({ length: segments }).map((_, index) => (
          <div 
            key={index} 
            className={`segment ${index < filledSegments ? 'filled' : 'empty'}`} 
            style={{ 
              transform: `rotate(${index * (360 / segments)}deg)` 
            }}
          />
        ))}
        <div className="match-score">{Math.round(score)}%</div>
      </div>
      {showText && <div className="match-quality-label">{label}</div>}
    </div>
  );
};

export default MatchQualityIndicator;
