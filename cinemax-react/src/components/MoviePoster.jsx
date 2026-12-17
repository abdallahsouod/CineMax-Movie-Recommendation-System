import { useEffect, useState } from 'react';
import { buildPosterUrl } from '../utils/poster';
import fallback from '../assets/poster-fallback.svg';

// Single source of truth for poster images across all pages.
export default function MoviePoster({ posterPath, title, className = '', as: Tag = 'div', children, ...rest }) {
  const url = buildPosterUrl(posterPath);
  const [src, setSrc] = useState(url || fallback);
  useEffect(() => { setSrc(url || fallback); }, [url]);
  return (
    <Tag className={`poster has-img ${className}`} style={{ '--h': 220 }} {...rest}>
      <img className="poster-img" src={src} alt={title ? `${title} poster` : 'Movie poster'} loading="lazy"
        onError={() => { if (src !== fallback) setSrc(fallback); }} />
      {children}
    </Tag>
  );
}
