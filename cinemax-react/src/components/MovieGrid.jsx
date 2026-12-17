import MovieCard from './MovieCard';
import { Loading, ErrorState, Empty } from './StatusState';
// Grid with built-in loading / error / empty states. `cols` keeps the original row-cols classes.
export default function MovieGrid({ movies, loading, error, onRetry, empty, onRemove, showMatch, cols = 'row-cols-2 row-cols-md-3 row-cols-lg-5' }) {
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={onRetry} />;
  if (!movies?.length) return empty ?? <Empty title="No movies found" />;
  return (
    <div className={`row ${cols} g-3`}>
      {movies.map((m, i) => <MovieCard key={m.id ?? i} movie={m} onRemove={onRemove} showMatch={showMatch} />)}
    </div>
  );
}
