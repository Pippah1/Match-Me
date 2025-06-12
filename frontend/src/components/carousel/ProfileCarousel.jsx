import { useState, useEffect } from 'react';
import '../../styles/ProfileCarousel.css';

const ProfileCarousel = ({ images }) => {
  const [current, setCurrent] = useState(0);
  const [imageErrors, setImageErrors] = useState({});
  const length = images.length;
  
  // Reset current slide when image array changes
  useEffect(() => {
    setCurrent(0);
    setImageErrors({});
  }, [images]);

  const nextSlide = () => {
    setCurrent(current === length - 1 ? 0 : current + 1);
  };

  const prevSlide = () => {
    setCurrent(current === 0 ? length - 1 : current - 1);
  };
  return (
    <main className="main-karusell">
      <div className="karusell">        {images.map((src, index) => (
          <div
            key={index}
            className={`profile-card ${index === current ? 'active' : 'inactive'}`}
          >
            {imageErrors[index] ? (
              <div className="image-error">
                <span>Image not available</span>
              </div>
            ) : (
              <img
                src={src}
                alt={`Profile ${index}`}
                className="object-cover"
                onError={() => setImageErrors(prev => ({ ...prev, [index]: true }))}
              />
            )}
          </div>
        ))}

        {length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="nav-button prev-button"
              aria-label="Previous profile"
            >
              ‹
            </button>
            <button
              onClick={nextSlide}
              className="nav-button next-button"
              aria-label="Next profile"
            >
              ›
            </button>
            
            <div className="carousel-pagination">
              {images.map((_, index) => (
                <span 
                  key={index} 
                  className={`pagination-dot ${index === current ? 'active' : ''}`}
                  onClick={() => setCurrent(index)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export default ProfileCarousel;
