import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { movieService, recommendationService } from '../services';
import { normalizeMovie, formatDuration } from '../utils/normalize';
import { buildPosterUrl } from '../utils/poster';
import MovieGrid from '../components/MovieGrid';
import { useAuth } from '../context/AuthContext';
import { Empty } from '../components/StatusState';

export default function Home() {
  const { isAuthed } = useAuth();

  const latest = useApi(
    async () => (await movieService.getAll()).items.slice(0, 5).map(normalizeMovie)
  );

  const top = useApi(
    async () => (await movieService.topRated()).map(normalizeMovie)
  );

  const recs = useApi(
    async () => (await recommendationService.get()).slice(0, 5).map(normalizeMovie),
    [isAuthed],
    { skip: !isAuthed }
  );

  // Random featured movie
  const [featuredMovie, setFeaturedMovie] = useState(null);

  useEffect(() => {
    if (!top.data?.length) return;

    const movies = top.data.filter(
      movie => movie.posterPath && movie.id
    );

    if (!movies.length) return;

    const selectRandomMovie = () => {
      setFeaturedMovie(previousMovie => {
        let availableMovies = movies;

        // Avoid showing the same movie twice consecutively
        if (movies.length > 1 && previousMovie) {
          availableMovies = movies.filter(
            movie => movie.id !== previousMovie.id
          );
        }

        const randomIndex = Math.floor(
          Math.random() * availableMovies.length
        );

        return availableMovies[randomIndex];
      });
    };

    selectRandomMovie();

    const interval = setInterval(selectRandomMovie, 30000);

    return () => clearInterval(interval);
  }, [top.data]);

  const f = featuredMovie;
  const heroImg = f && buildPosterUrl(f.posterPath);

  return (
    <div className="container pt-4">

      {/* Random Featured Movie */}
      {f && (
        <section
          className="hero"
          style={
            heroImg
              ? {
                backgroundImage: `
          linear-gradient(
            90deg,
            rgba(15, 15, 20, 0.98) 0%,
            rgba(15, 15, 20, 0.75) 45%,
            rgba(15, 15, 20, 0.25) 100%
          ),
          url("${heroImg}")
        `,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }
              : undefined
          }
        >
          <div className="hero-content">
            <span className="tag">Featured Movie</span>

            <h1 className="display-5 fw-bold">
              {f.title}
            </h1>

            {f.genres.length > 0 && (
              <div className="mb-2">
                {f.genres.map((genre) => (
                  <span className="tag" key={genre}>
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <p className="mb-2">
              {f.rating !== null && (
                <b className="text-warning">
                  <i className="bi bi-star-fill" /> {f.rating.toFixed(1)}
                </b>
              )}

              {f.duration && ` · ${formatDuration(f.duration)}`}

              {f.year && ` · ${f.year}`}
            </p>

            {f.description && (
              <p className="text-muted">
                {f.description}
              </p>
            )}

            <Link
              className="btn btn-accent me-2"
              to={`/movies/${f.id}`}
            >
              <i className="bi bi-play-fill" /> View details
            </Link>

            <Link
              className="btn btn-ghost"
              to="/watchlist"
            >
              <i className="bi bi-plus-lg" /> Watchlist
            </Link>
          </div>
        </section>
      )}

      {/* Latest Movies */}
      <div className="section-title">
        <span>Latest added</span>

        <Link className="small" to="/movies">
          View all <i className="bi bi-arrow-right" />
        </Link>
      </div>

      <MovieGrid
        movies={latest.data}
        loading={latest.loading}
        error={latest.error}
        onRetry={latest.reload}
      />

      {/* Top Rated */}
      <div className="section-title">
        <span>Top rated</span>

        <Link className="small" to="/movies">
          View all <i className="bi bi-arrow-right" />
        </Link>
      </div>

      <MovieGrid
        movies={top.data?.slice(0, 5)}
        loading={top.loading}
        error={top.error}
        onRetry={top.reload}
      />

      {/* Recommendations */}
      <div className="section-title">
        <span>Recommended for you</span>

        <Link className="small" to="/recommendations">
          View all <i className="bi bi-arrow-right" />
        </Link>
      </div>

      {isAuthed ? (
        <MovieGrid
          movies={recs.data}
          loading={recs.loading}
          error={recs.error}
          onRetry={recs.reload}
          showMatch
          empty={
            <Empty
              icon="hand-thumbs-up"
              title="No recommendations yet"
              text="Rate a few movies to get personalized picks."
            />
          }
        />
      ) : (
        <Empty
          icon="person-circle"
          title="Sign in for recommendations"
          action={
            <Link className="btn btn-accent" to="/login">
              Login
            </Link>
          }
        />
      )}

    </div>
  );
}