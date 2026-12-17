import { Link } from 'react-router-dom';
import MoviePoster from './MoviePoster';

export default function MovieCard({ movie, onRemove, showMatch }) {
  const m = movie;
  return (
    <div className="col">
      <article className="movie-card" data-movie-id={m.id}>
        {onRemove && <button className="remove-btn" title="Remove" aria-label="Remove" onClick={() => onRemove(m)}><i className="bi bi-x-lg" /></button>}
        <MoviePoster as={Link} to={`/movies/${m.id}`} posterPath={m.posterPath} title={m.title}>
          {m.rating !== null && <span className="rating-badge"><i className="bi bi-star-fill" /> {Number(m.rating).toFixed(1)}</span>}
          {showMatch && m.match !== null && !onRemove && <span className="match-badge">{Math.round(m.match <= 1 ? m.match * 100 : m.match)}% Match</span>}
          <span className="ptitle">{m.title}</span>
        </MoviePoster>
        <div className="p-3">
          <h3 className="h6 mb-1 text-truncate">{m.title}</h3>
          <small className="text-muted">{[m.year, m.genres.join(', ') || m.language].filter(Boolean).join(' · ')}</small>
        </div>
      </article>
    </div>
  );
}
