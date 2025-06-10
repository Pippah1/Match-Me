import { useState } from 'react';

const ProfileCarousel = ({ images }) => {
  const [current, setCurrent] = useState(0);
  const length = images.length;

  const nextSlide = () => {
    setCurrent(current === length - 1 ? 0 : current + 1);
  };

  const prevSlide = () => {
    setCurrent(current === 0 ? length - 1 : current - 1);
  };

  return (
    <main className="main-karusell">
      <div className="karusell">
        {images.map((src, index) => (
          <div
            key={index}
            className={`profile-card ${index === current ? 'active' : 'inactive'}`}
          >
            <img
              src={src}
              alt={`Profile ${index}`}
              className="object-cover"
            />
          </div>
        ))}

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
      </div>
    </main>
  );
};

export default ProfileCarousel;
