import { Link, NavLink, useNavigate } from 'react-router-dom';
import SearchBar from './SearchBar';
import { useAuth } from '../context/AuthContext';

export const NAV_LINKS = [['/', 'Home', 'house'], ['/movies', 'Movies', 'film'], ['/recommendations', 'For You', 'hand-thumbs-up'], ['/watchlist', 'Watchlist', 'bookmark'], ['/favorites', 'Favorites', 'heart']];

export default function Navbar() {
  const nav = useNavigate();
  const { isAuthed, user, logout } = useAuth();
  const name = user?.Name || user?.name || user?.Username || user?.username;
  return (
    <header><nav className="navbar navbar-expand-lg sticky-top navbar-dark"><div className="container">
      <Link className="navbar-brand brand" to="/"><i className="bi bi-play-btn-fill text-info" /> CINE<span>MAX</span></Link>
      <button className="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#nv"><span className="navbar-toggler-icon" /></button>
      <div className="collapse navbar-collapse" id="nv">
        <ul className="navbar-nav mx-auto">
          {NAV_LINKS.map(([to, label, icon]) => <li className="nav-item" key={to}><NavLink end={to === '/'} className="nav-link" to={to}><i className={`bi bi-${icon}`} /> {label}</NavLink></li>)}
        </ul>
        <SearchBar compact onSearch={(q) => nav(q ? `/movies?q=${encodeURIComponent(q)}` : '/movies')} />
        <div className="dropdown">
          <a className="btn btn-ghost btn-sm dropdown-toggle" data-bs-toggle="dropdown" role="button"><i className="bi bi-person-circle" /> {isAuthed ? (name || 'Account') : 'Account'}</a>
          <ul className="dropdown-menu dropdown-menu-end">
            {isAuthed ? <>
              <li><Link className="dropdown-item" to="/profile">Profile</Link></li>
              <li><a className="dropdown-item" href="#" onClick={(e) => { e.preventDefault(); logout(); nav('/login'); }}>Logout</a></li>
            </> : <>
              <li><Link className="dropdown-item" to="/login">Login</Link></li>
              <li><Link className="dropdown-item" to="/register">Register</Link></li>
            </>}
          </ul>
        </div>
      </div>
    </div></nav></header>
  );
}
