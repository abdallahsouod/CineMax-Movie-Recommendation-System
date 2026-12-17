import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { listService } from '../services';
import { normalizeMovie } from '../utils/normalize';
import MovieGrid from '../components/MovieGrid';
import { Empty } from '../components/StatusState';

// Shared implementation for Watchlist and Favorites (same original layout).
export default function UserList({ listType, title, subtitle, emptyIcon, emptyTitle, emptyText }) {
  const list = useApi(async () => (await listService.get(listType)).map(normalizeMovie), [listType]);
  const remove = async (m) => {
    const prev = list.data;
    list.setData((d) => d.filter((x) => x.id !== m.id)); // optimistic, like the original
    try { await listService.remove(m.id, listType); } catch (e) { list.setData(prev); alert(e.message); }
  };
  return (
    <div className="container">
      <div className="mt-4"><h1 className="h2 fw-bold">{title}</h1><p className="text-muted">{subtitle}</p></div>
      <MovieGrid movies={list.data} loading={list.loading} error={list.error} onRetry={list.reload} onRemove={remove}
        empty={<Empty icon={emptyIcon} title={emptyTitle} text={emptyText} action={<Link to="/movies" className="btn btn-accent">Explore movies</Link>} />} />
    </div>
  );
}
