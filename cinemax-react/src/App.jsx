import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Movies from './pages/Movies';
import MovieDetails from './pages/MovieDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Watchlist from './pages/Watchlist';
import Favorites from './pages/Favorites';
import Recommendations from './pages/Recommendations';
import { Empty } from './components/StatusState';

const TITLES = { '/': 'Home', '/movies': 'Explore Movies', '/login': 'Login', '/register': 'Register', '/profile': 'Profile', '/watchlist': 'Watchlist', '/favorites': 'Favorites', '/recommendations': 'Recommendations' };

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => { if (TITLES[pathname]) document.title = `${TITLES[pathname]} – CineMax`; window.scrollTo(0, 0); }, [pathname]);
  const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/movies/:id" element={<MovieDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={guard(<Profile />)} />
          <Route path="/watchlist" element={guard(<Watchlist />)} />
          <Route path="/favorites" element={guard(<Favorites />)} />
          <Route path="/recommendations" element={guard(<Recommendations />)} />
          <Route path="*" element={<div className="container"><Empty title="Page not found" /></div>} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
