import { useRef, useState, useCallback } from 'react';
import { getImageUrl, handleImageError } from '../../utils/format';

const ZOOM_SCALE = 2.5;
const LENS_SIZE = 120;

/**
 * Flipkart-style hover zoom: lens on main image + magnified panel beside it (desktop).
 */
export default function ImageZoom({ src, alt }) {
  const containerRef = useRef(null);
  const [active, setActive] = useState(false);
  const [lens, setLens] = useState({ x: 0, y: 0 });
  const [bgPos, setBgPos] = useState({ x: 50, y: 50 });

  const imageSrc = getImageUrl(src);

  const updatePosition = useCallback((clientX, clientY) => {
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const half = LENS_SIZE / 2;

    let x = clientX - rect.left - half;
    let y = clientY - rect.top - half;

    x = Math.max(0, Math.min(x, rect.width - LENS_SIZE));
    y = Math.max(0, Math.min(y, rect.height - LENS_SIZE));

    const centerX = ((x + half) / rect.width) * 100;
    const centerY = ((y + half) / rect.height) * 100;

    setLens({ x, y });
    setBgPos({ x: centerX, y: centerY });
  }, []);

  const handleMouseMove = (e) => {
    updatePosition(e.clientX, e.clientY);
  };

  const handleMouseEnter = (e) => {
    setActive(true);
    updatePosition(e.clientX, e.clientY);
  };

  const handleMouseLeave = () => {
    setActive(false);
  };

  return (
    <div className="relative overflow-visible">
      <div
        ref={containerRef}
        className="relative aspect-square w-full overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
      >
        <img
          src={imageSrc}
          alt={alt}
          onError={handleImageError}
          className="h-full w-full object-cover select-none"
          draggable={false}
        />

        {active && (
          <div
            className="pointer-events-none absolute hidden border-2 border-primary-500/70 bg-white/20 shadow-sm lg:block"
            style={{
              width: LENS_SIZE,
              height: LENS_SIZE,
              left: lens.x,
              top: lens.y,
            }}
            aria-hidden
          />
        )}
      </div>

      {active && (
        <div
          className="pointer-events-none absolute left-full top-0 z-20 ml-4 hidden aspect-square w-[min(100%,22rem)] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl lg:block"
          aria-hidden
        >
          <div
            className="h-full w-full bg-gray-100 bg-no-repeat"
            style={{
              backgroundImage: `url(${imageSrc})`,
              backgroundSize: `${ZOOM_SCALE * 100}%`,
              backgroundPosition: `${bgPos.x}% ${bgPos.y}%`,
            }}
          />
        </div>
      )}

      <p className="mt-2 hidden text-center text-xs text-gray-400 lg:block">
        Hover over the image to zoom
      </p>
    </div>
  );
}
