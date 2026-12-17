import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { recommendationService } from '../services';
import { normalizeMovie } from '../utils/normalize';
import MovieGrid from '../components/MovieGrid';
import { Empty } from '../components/StatusState';
export default function Recommendations() {
  const recs = useApi(async () => (await recommendationService.get()).map(normalizeMovie));
  return (
    <div className="container">
      <div className="mt-4"><h1 className="h2 fw-bold">Personalized Recommendations</h1><p className="text-muted">Based on your ratings, watchlist and favorites.</p></div>
      <MovieGrid movies={recs.data} loading={recs.loading} error={recs.error} onRetry={recs.reload} showMatch
        empty={<Empty icon="hand-thumbs-up" title="No recommendations yet" text="Rate or favorite a few movies first." action={<Link to="/movies" className="btn btn-accent">Explore movies</Link>} />} />
    </div>
  );
}
