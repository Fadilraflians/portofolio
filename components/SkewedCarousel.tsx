import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Github } from 'lucide-react';
import './SkewedCarousel.css';

export interface SkewedCard {
  id: string | number;
  title: string;
  subtitle?: string;
  description: string;
  imageUrl: string;
  tags?: string[];
  liveUrl?: string;
  sourceUrl?: string;
  onDetailClick?: () => void;
}

interface SkewedCarouselProps {
  cards: SkewedCard[];
  autoplay?: boolean;
  autoplayDelay?: number;
}

const SkewedCarousel: React.FC<SkewedCarouselProps> = ({
  cards,
  autoplay = false,
  autoplayDelay = 4000,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [translateX, setTranslateX] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const autoplayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalCards = cards.length;

  // Calculate position label for each card relative to current center
  const getPosition = (index: number): string => {
    const diff = index - currentIndex;
    if (diff === 0) return 'center';
    if (diff === 1 || diff === -(totalCards - 1)) return 'right-1';
    if (diff === 2 || diff === -(totalCards - 2)) return 'right-2';
    if (diff === -1 || diff === totalCards - 1) return 'left-1';
    if (diff === -2 || diff === totalCards - 2) return 'left-2';
    return 'hidden';
  };

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex((index + totalCards) % totalCards);
  }, [totalCards]);

  const nextSlide = useCallback(() => {
    goToSlide(currentIndex + 1);
  }, [currentIndex, goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide(currentIndex - 1);
  }, [currentIndex, goToSlide]);

  // Autoplay
  useEffect(() => {
    if (!autoplay) return;
    autoplayRef.current = setTimeout(nextSlide, autoplayDelay);
    return () => {
      if (autoplayRef.current) clearTimeout(autoplayRef.current);
    };
  }, [autoplay, autoplayDelay, currentIndex, nextSlide]);

  // Drag handlers
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setStartX(clientX);
    if (autoplayRef.current) clearTimeout(autoplayRef.current);
  };

  const handleDragMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    setTranslateX(clientX - startX);
  };

  const handleDragEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    // threshold: 60px drag triggers slide change
    if (translateX > 60) {
      prevSlide();
    } else if (translateX < -60) {
      nextSlide();
    }

    setTranslateX(0);
  };

  // Keyboard nav
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === 'ArrowRight') nextSlide();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [nextSlide, prevSlide]);

  return (
    <div className="skewed-carousel">
      {/* Track */}
      <div
        ref={trackRef}
        className="skc-track"
        onMouseDown={handleDragStart}
        onMouseMove={handleDragMove}
        onMouseUp={handleDragEnd}
        onMouseLeave={handleDragEnd}
        onTouchStart={handleDragStart}
        onTouchMove={handleDragMove}
        onTouchEnd={handleDragEnd}
        style={{
          transform: isDragging ? `translateX(${translateX}px)` : undefined,
          transition: isDragging ? 'none' : undefined,
        }}
      >
        {cards.map((card, index) => {
          const pos = getPosition(index);
          const isCenter = pos === 'center';
          
          return (
            <div
              key={card.id}
              className="skc-card"
              data-pos={pos}
              onClick={() => {
                if (!isCenter && pos !== 'hidden') {
                  goToSlide(index);
                }
              }}
            >
              <div className="skc-card-inner">
                {/* Image */}
                <div className="skc-image-wrap">
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    className="skc-image"
                    draggable={false}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="280" height="240" viewBox="0 0 280 240"%3E%3Crect fill="%230f172a" width="280" height="240"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-family="sans-serif" font-size="14"%3ENo Image%3C/text%3E%3C/svg%3E';
                    }}
                  />
                </div>

                {/* Content */}
                <div className="skc-content">
                  {card.subtitle && (
                    <div className="skc-eyebrow">{card.subtitle}</div>
                  )}
                  <h3 className="skc-title">{card.title}</h3>
                  <p className="skc-desc">{card.description}</p>

                  {card.tags && card.tags.length > 0 && (
                    <div className="skc-tags">
                      {card.tags.slice(0, 3).map((tag, i) => (
                        <span key={i} className="skc-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action buttons - only show for center card */}
                  {isCenter && (
                    <div className="skc-actions">
                      {card.onDetailClick && (
                        <button
                          className="skc-btn skc-btn-primary"
                          onClick={(e) => {
                            e.stopPropagation();
                            card.onDetailClick?.();
                          }}
                        >
                          <ExternalLink />
                          Detail Project
                        </button>
                      )}
                      {card.sourceUrl && (
                        <a
                          href={card.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="skc-btn skc-btn-secondary"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Github />
                          Repository
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation arrows */}
      <div className="skc-arrows">
        <button
          className="skc-arrow"
          onClick={prevSlide}
          aria-label="Previous slide"
        >
          <ChevronLeft />
        </button>
        <button
          className="skc-arrow"
          onClick={nextSlide}
          aria-label="Next slide"
        >
          <ChevronRight />
        </button>
      </div>

      {/* Dots indicator */}
      <div className="skc-dots">
        {cards.map((_, index) => (
          <button
            key={index}
            className={`skc-dot${index === currentIndex ? ' active' : ''}`}
            onClick={() => goToSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default SkewedCarousel;
