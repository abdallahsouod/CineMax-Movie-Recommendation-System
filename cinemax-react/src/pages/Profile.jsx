import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { userService, listService } from '../services';
import { normalizeMovie } from '../utils/normalize';
import MovieGrid from '../components/MovieGrid';
import { Loading, ErrorState, Empty } from '../components/StatusState';

export default function Profile() {
  const prof = useApi(async () => { const p = await userService.getProfile(); return p?.user || p; });
  const lists = useApi(async () => {
    const [w, f] = await Promise.all([listService.get('watchlist'), listService.get('favorites')]);
    return { watchlist: w.map(normalizeMovie), favorites: f.map(normalizeMovie) };
  });
  if (prof.loading) return <div className="container"><Loading text="Loading profile..." /></div>;
  if (prof.error) return <div className="container mt-4"><ErrorState error={prof.error} onRetry={prof.reload} /></div>;
  const u = prof.data || {};
  const name = u.Name || u.name || u.FullName || u.Username || u.username || 'User';
  const email = u.Email || u.email || '';
  const dob = u.DateOfBirth || u.dateOfBirth || u.DOB;
  const since = u.CreatedAt || u.createdAt || u.JoinDate;
  const fmt = (d) => new Date(d).toISOString().slice(0, 10);
  const count = (k, x) => x ?? (lists.loading ? '…' : lists.data?.[k]?.length ?? '—');
  return (
    <div className="container py-4"><div className="row g-4">
      <div className="col-lg-4"><div className="panel p-4 text-center">
        <span className="avatar avatar-lg mb-3">{name[0]?.toUpperCase()}</span>
        <h3>{name}</h3><p className="text-muted">{email}</p>
        {(dob || since) && <p className="text-muted small">{[dob && `Born ${fmt(dob)}`, since && `Member since ${new Date(since).getFullYear()}`].filter(Boolean).join(' · ')}</p>}
        <div className="row g-2 mt-3">
          <div className="col-6"><div className="stat"><b>{count('watchlist')}</b>Watchlist</div></div>
          <div className="col-6"><div className="stat"><b>{count('favorites')}</b>Favorites</div></div>
          <div className="col-6"><div className="stat"><b>{u.RatingsCount ?? u.ratingsCount ?? '—'}</b>Ratings</div></div>
          <div className="col-6"><div className="stat"><b>{u.ReviewsCount ?? u.reviewsCount ?? '—'}</b>Reviews</div></div>
        </div>
        <Link to="/watchlist" className="btn btn-accent w-100 mt-3">Watchlist</Link>
        <Link to="/favorites" className="btn btn-ghost w-100 mt-2">Favorites</Link>
      </div></div>
      <div className="col-lg-8">
        <div className="section-title mt-0">My favorites</div>
        <MovieGrid cols="row-cols-2 row-cols-md-4" movies={lists.data?.favorites.slice(0, 8)} loading={lists.loading} error={lists.error} onRetry={lists.reload}
          empty={<Empty icon="heart" title="No favorites yet" />} />
      </div>
    </div></div>
  );
}
