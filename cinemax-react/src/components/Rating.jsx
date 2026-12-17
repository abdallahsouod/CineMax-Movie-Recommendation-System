import { useState } from 'react';

// Interactive 5-star rating control or read-only stars.
export default function Rating({
  value = 0,
  onRate,
  readOnly = false,
  disabled = false
}) {
  const [hover, setHover] = useState(0);

  const safeValue = Math.min(5, Math.max(0, Math.round(Number(value) || 0)));

  if (readOnly) {
    return (
      <span className="text-warning small">
        {'★'.repeat(safeValue)}
        {'☆'.repeat(5 - safeValue)}
      </span>
    );
  }

  const shown = hover || safeValue;

  return (
    <div className="stars" onMouseLeave={() => setHover(0)}>
      {Array.from({ length: 5 }, (_, i) => i + 1).map((n) => (
        <i
          key={n}
          className={`bi bi-star-fill ${n <= shown ? 'on' : ''}`}
          role="button"
          aria-label={`${n} stars`}
          onMouseEnter={() => !disabled && setHover(n)}
          onClick={() => !disabled && onRate?.(n)}
        />
      ))}

      <span className="ms-2 text-muted">
        {safeValue ? `${safeValue}/5` : ''}
      </span>
    </div>
  );
}
