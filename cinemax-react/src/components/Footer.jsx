import { Link } from 'react-router-dom';
import { NAV_LINKS } from './Navbar';
export default function Footer() {
  return (
    <footer><div className="container d-flex flex-wrap justify-content-between gap-2">
      <span className="brand fs-5">CINE<span>MAX</span></span>
      <div className="d-flex gap-3">{NAV_LINKS.map(([to, l]) => <Link key={to} to={to}>{l}</Link>)}</div>
      <small>© 2026 CineMax. Poster images provided by TMDB.</small>
    </div></footer>
  );
}
