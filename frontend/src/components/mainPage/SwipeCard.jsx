import { useState, useRef, useEffect } from 'react';
import ProfileCarousel from '../carousel/ProfileCarousel';
import '../../styles/SwipeCard.css';

const SwipeCard = ({ profile, onSwipeLeft, onSwipeRight, onShowInfo }) => {
  const cardRef = useRef(null);
  const [startX, setStartX] = useState(0);
  const [currentX, setCurrentX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState(null);
  const threshold = 100; // Minimum drag distance to trigger swipe

  useEffect(() => {
    if (swipeDirection === 'right') {
      setTimeout(() => {
        onSwipeRight();
        resetCardPosition();
      }, 300);
    } else if (swipeDirection === 'left') {
      setTimeout(() => {
        onSwipeLeft();
        resetCardPosition();
      }, 300);
    }
  }, [swipeDirection]);

  const handleTouchStart = (e) => {
    setStartX(e.touches[0].clientX);
    setIsDragging(true);
  };

  const handleMouseDown = (e) => {
    setStartX(e.clientX);
    setIsDragging(true);
  };

  const handleTouchMove = (e) => {
    if (isDragging) {
      setCurrentX(e.touches[0].clientX - startX);
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setCurrentX(e.clientX - startX);
    }
  };

  const handleDragEnd = () => {
    if (isDragging) {
      if (currentX > threshold) {
        setSwipeDirection('right');
      } else if (currentX < -threshold) {
        setSwipeDirection('left');
      } else {
        resetCardPosition();
      }
      setIsDragging(false);
    }
  };

  const resetCardPosition = () => {
    setCurrentX(0);
    setSwipeDirection(null);
  };

  const handleSwipeLeft = () => {
    setSwipeDirection('left');
  };

  const handleSwipeRight = () => {
    setSwipeDirection('right');
  };

  const cardStyle = {
    transform: `translateX(${currentX}px) rotate(${currentX * 0.1}deg)`,
    transition: isDragging ? 'none' : 'transform 0.3s ease',
    opacity: Math.max(1 - Math.abs(currentX) / 500, 0.5)
  };

  const getOverlayStyle = () => {
    if (currentX > 50) {
      return { opacity: currentX / 100, color: 'green' };
    } else if (currentX < -50) {
      return { opacity: Math.abs(currentX) / 100, color: 'red' };
    }
    return { opacity: 0 };
  };

  return (
    <div className="swipe-card-container">
      <div
        className={`swipe-card ${swipeDirection ? `swipe-${swipeDirection}` : ''}`}
        ref={cardRef}
        style={cardStyle}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleDragEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
      >
        <div className="swipe-overlay like" style={getOverlayStyle().color === 'green' ? getOverlayStyle() : { opacity: 0 }}>
          LIKE
        </div>
        <div className="swipe-overlay nope" style={getOverlayStyle().color === 'red' ? getOverlayStyle() : { opacity: 0 }}>
          NOPE
        </div>
        
        <div className="card-content">
          {profile.pictures && profile.pictures.length > 0 ? (
            <ProfileCarousel images={profile.pictures} />
          ) : (
            <div className="no-image">No images available</div>
          )}
          
          <div className="profile-info">
            <h3>{profile.username || 'Anonymous'}, {profile.age || '?'}</h3>
            <p>{profile.location || 'Unknown location'}</p>
          </div>
        </div>
      </div>

      <div className="action-buttons">
        <button className="swipe-button reject" onClick={handleSwipeLeft}>✕</button>
        <button className="swipe-button info" onClick={onShowInfo}>ℹ️</button>
        <button className="swipe-button accept" onClick={handleSwipeRight}>♥</button>
      </div>
    </div>
  );
};

export default SwipeCard;
