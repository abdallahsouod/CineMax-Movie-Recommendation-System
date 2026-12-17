import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { movieService } from '../services';
import { normalizeMovie } from '../utils/normalize';
import MovieGrid from '../components/MovieGrid';
import SearchBar from '../components/SearchBar';

const PAGE_SIZE = 20;

export default function Movies() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const genreId = params.get('genreId') || '';
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);

  const res = useApi(async () => {
    setPage(1);
    if (q) return { items: (await movieService.search(q)).map(normalizeMovie) };
    if (genreId) return { items: (await movieService.byGenre(genreId)).map(normalizeMovie) };
    const { items, count } = await movieService.getAll();
    return { items: items.map(normalizeMovie), count };
  }, [q, genreId]);

  const sorted = useMemo(() => {
    const r = [...(res.data?.items || [])];
    r.sort((a, b) => sort === 'rating' ? (b.rating ?? -1) - (a.rating ?? -1) : sort === 'year' ? (b.year ?? 0) - (a.year ?? 0) : a.title.localeCompare(b.title));
    return r;
  }, [res.data, sort]);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const shown = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const total = res.data?.count ?? sorted.length;
  const go = (p) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const nums = Array.from({ length: Math.min(5, pages) }, (_, i) => Math.min(Math.max(1, page - 2), Math.max(1, pages - 4)) + i);

  return (
    <div className="container">
      <div className="mt-4"><h1 className="h2 fw-bold">Explore Movies</h1><p className="text-muted">Search and filter the full catalogue.</p></div>
      <SearchBar initial={q} onSearch={(v) => setParams(v ? { q: v } : {})}>
        <div className="col-md-4"><select className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="rating">Sort: Top rated</option><option value="year">Sort: Newest</option><option value="title">Sort: Title A–Z</option>
        </select></div>
      </SearchBar>
      {(q || genreId) && <div className="mb-3 d-flex flex-wrap gap-2"><span className="chip active" onClick={() => setParams({})}>{q ? `“${q}”` : `Genre #${genreId}`} <i className="bi bi-x" /></span></div>}
      {!res.loading && !res.error && <p className="text-muted">{total.toLocaleString()} movies</p>}
      <MovieGrid movies={shown} loading={res.loading} error={res.error} onRetry={res.reload} />
      {pages > 1 && !res.loading && <nav className="mt-4"><ul className="pagination justify-content-center">
        <li className={`page-item ${page === 1 ? 'disabled' : ''}`}><button className="page-link" onClick={() => go(page - 1)}>Prev</button></li>
        {nums.map((n) => <li key={n} className={`page-item ${n === page ? 'active' : ''}`}><button className="page-link" onClick={() => go(n)}>{n}</button></li>)}
        <li className={`page-item ${page === pages ? 'disabled' : ''}`}><button className="page-link" onClick={() => go(page + 1)}>Next</button></li>
      </ul></nav>}
    </div>
  );
}
