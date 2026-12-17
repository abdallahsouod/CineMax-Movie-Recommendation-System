import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { movieService, ratingService, reviewService, listService } from '../services';
import { normalizeMovie, normalizeReview, summarizeRatings, formatDuration } from '../utils/normalize';
import { buildPosterUrl } from '../utils/poster';
import { useAuth } from '../context/AuthContext';
import MoviePoster from '../components/MoviePoster';
import Rating from '../components/Rating';
import ReviewCard from '../components/ReviewCard';
import { Loading, ErrorState, Empty } from '../components/StatusState';

const idOf = (m) => String(normalizeMovie(m)?.id);

const cleanActorName = (name) =>
  String(name ?? '')
    .replace(/^['"]+|['"]+$/g, '')
    .trim();

const getInitials = (name) => {
  const parts = cleanActorName(name).split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const INITIAL_ACTORS_LIMIT = 12;

export default function MovieDetails() {
  const { id } = useParams();
  const nav = useNavigate();
  const { isAuthed, userId } = useAuth();

  const movie = useApi(
    async () => normalizeMovie(await movieService.getById(id)),
    [id]
  );

  const ratings = useApi(async () => {
    const { list, raw } = await ratingService.getForMovie(id);
    return { ...summarizeRatings(list, raw), list };
  }, [id]);

  const reviews = useApi(
    async () => (await reviewService.getForMovie(id)).map(normalizeReview),
    [id]
  );

  const [inList, setInList] = useState({
    watchlist: false,
    favorites: false
  });

  const [myRating, setMyRating] = useState(0);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  // حركة عنوان Reviews عند الضغط
  const [reviewTitleNudge, setReviewTitleNudge] = useState(false);

  // توسيع وطي قائمة الممثلين
  const [showAllActors, setShowAllActors] = useState(false);

  // تحميل تقييم المستخدم الحالي من قاعدة البيانات
  useEffect(() => {
    let cancelled = false;

    setMyRating(0);

    if (!isAuthed) return;

    ratingService.getMyRating(id)
      .then((data) => {
        if (!cancelled) {
          setMyRating(
            data?.ratingValue != null
              ? Number(data.ratingValue) / 2
              : 0
          );
        }
      })
      .catch((error) => {
        console.error('Failed to load my rating:', error);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isAuthed, userId]);

  useEffect(() => {
    setShowAllActors(false);
  }, [id]);

  useEffect(() => {
    if (!isAuthed) return;

    Promise.all(
      ['watchlist', 'favorites'].map((t) =>
        listService
          .get(t)
          .then((l) => l.some((m) => idOf(m) === String(id)))
          .catch(() => false)
      )
    ).then(([w, f]) => setInList({ watchlist: w, favorites: f }));
  }, [id, isAuthed]);

  const requireAuth = () => {
    if (!isAuthed) {
      nav('/login', { state: { from: `/movies/${id}` } });
      return false;
    }

    return true;
  };

  const flash = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 3500);
  };

  const toggleList = async (type) => {
    if (!requireAuth()) return;

    try {
      inList[type]
        ? await listService.remove(id, type)
        : await listService.add(id, type);

      setInList((s) => ({
        ...s,
        [type]: !s[type]
      }));
    } catch (e) {
      flash('danger', e.message);
    }
  };

  // إرسال التقييم
  const rate = async (n) => {
    if (!requireAuth()) return;

    try {
      await ratingService.rate(id, n);

      // الاحتفاظ بالتقييم المختار في الواجهة
      setMyRating(n);

      ratings.reload();
    } catch (e) {
      flash('danger', e.message);
    }
  };

  // إرسال Review
  const submitReview = async (e) => {
    e.preventDefault();

    if (!requireAuth() || !text.trim()) return;

    try {
      await reviewService.create(
        id,
        text.trim(),
        myRating || undefined
      );

      setText('');
      reviews.reload();

      flash('success', 'Review posted.');
    } catch (err) {
      flash('danger', err.message);
    }
  };

  // تعديل Review
  const saveReview = async (r, t) => {
    try {
      await reviewService.update(r.id, t);
      reviews.reload();
    } catch (e) {
      flash('danger', e.message);
      throw e;
    }
  };

  // حذف Review
  const confirmDelete = async () => {
    try {
      await reviewService.remove(toDelete.id);
      reviews.reload();
    } catch (e) {
      flash('danger', e.message);
    }

    setToDelete(null);
  };

  const handleReviewTitleClick = () => {
    setReviewTitleNudge(true);
    setTimeout(() => setReviewTitleNudge(false), 260);
  };

  if (movie.loading) {
    return (
      <div className="container">
        <Loading text="Loading movie..." />
      </div>
    );
  }

  if (movie.error) {
    return (
      <div className="container mt-4">
        <ErrorState error={movie.error} onRetry={movie.reload} />
      </div>
    );
  }

  const m = movie.data;

  if (!m) {
    return (
      <div className="container">
        <Empty
          title="Movie not found"
          action={
            <Link className="btn btn-accent" to="/movies">
              Explore movies
            </Link>
          }
        />
      </div>
    );
  }

  document.title = `${m.title} – CineMax`;

  const bg = buildPosterUrl(m.posterPath);
  const r = ratings.data;

  const actorList = Array.isArray(m.actors) ? m.actors : [];
  const totalActors = m.actorCount ?? actorList.length;
  const hasMoreActors = actorList.length > INITIAL_ACTORS_LIMIT;

  const visibleActors = showAllActors
    ? actorList
    : actorList.slice(0, INITIAL_ACTORS_LIMIT);

  return (
    <>
      <div
        className="backdrop"
        style={{
          '--h': 220,
          ...(bg
            ? {
                background: `linear-gradient(0deg,var(--bg),transparent 70%), url(${bg}) center 20%/cover`
              }
            : {})
        }}
      />

      <div className="container details-wrap position-relative">
        {msg && (
          <div className={`alert alert-${msg.type}`}>
            {msg.text}
          </div>
        )}

        <div className="row g-4 align-items-start">
          <div className="col-md-4 col-lg-3">
            <div className="movie-card">
              <MoviePoster posterPath={m.posterPath} title={m.title}>
                <span className="ptitle">{m.title}</span>
              </MoviePoster>
            </div>

            <div className="row g-2 mt-2 align-items-stretch">
              <div className="col-6">
                <button
                  type="button"
                  className={`btn ${inList.watchlist ? 'btn-accent' : 'btn-ghost'} w-100 h-100 d-flex align-items-center justify-content-center gap-2 py-2`}
                  style={{ transition: 'transform 0.16s ease' }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.transform = 'scale(0.97)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                  onClick={() => toggleList('watchlist')}
                >
                  <i
                    className={`bi bi-bookmark${inList.watchlist ? '-check-fill' : '-plus'}`}
                  />
                  <span>Watchlist</span>
                </button>
              </div>

              <div className="col-6">
                <button
                  type="button"
                  className={`btn ${inList.favorites ? 'btn-accent' : 'btn-ghost'} w-100 h-100 d-flex align-items-center justify-content-center gap-2 py-2`}
                  style={{ transition: 'transform 0.16s ease' }}
                  onMouseDown={(e) => {
                    e.currentTarget.style.transform = 'scale(0.97)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                  onClick={() => toggleList('favorites')}
                >
                  <i
                    className={`bi bi-heart${inList.favorites ? '-fill' : ''}`}
                  />
                  <span>Favorite</span>
                </button>
              </div>
            </div>
          </div>

          <div className="col-md-8 col-lg-9">
            <h1 className="fw-bold">
              {m.title}{' '}
              {m.year && (
                <small className="text-muted fs-4">
                  ({m.year})
                </small>
              )}
            </h1>

            {m.genres.length > 0 && (
              <p className="text-muted">
                {m.genres.join(', ')}
              </p>
            )}

            <div className="d-flex flex-wrap gap-4 mb-3">
              {m.rating !== null && (
                <div>
                  <small className="text-muted d-block">TMDB</small>
                  <b className="text-warning">
                    <i className="bi bi-star-fill" />{' '}
                    {m.rating.toFixed(1)}/10
                  </b>
                </div>
              )}

              <div>
                <small className="text-muted d-block">Users</small>
                <b>
                  {ratings.loading
                    ? '…'
                    : r?.avg
                      ? `${r.avg.toFixed(1)}/5 (${r.count.toLocaleString()})`
                      : 'No ratings yet'}
                </b>
              </div>

              <div>
                <small className="text-muted d-block">Duration</small>
                <b>{formatDuration(m.duration) || '—'}</b>
              </div>

              <div>
                <small className="text-muted d-block">Language</small>
                <b>{m.language || '—'}</b>
              </div>

              <div>
                <small className="text-muted d-block">Country</small>
                <b>{m.country || '—'}</b>
              </div>
            </div>

            <div className="panel p-3 mb-3">
              <h5>Overview</h5>
              <p className="mb-0">
                {m.description || 'No overview available.'}
              </p>
            </div>

            {/* Rate this movie */}
            <div className="panel p-3 mb-3">
              <h5>Rate this movie</h5>

              <Rating
                value={myRating}
                onRate={rate}
              />

              {!isAuthed && (
                <small className="text-muted d-block mt-1">
                  <Link to="/login">Log in</Link> to rate.
                </small>
              )}
            </div>

            {/* Cast */}
            <div className="panel p-3">
              <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
                <div className="d-flex align-items-center gap-2">
                  <h5 className="mb-0">Cast</h5>

                  <span className="badge rounded-pill bg-secondary px-3 py-2">
                    {totalActors}{' '}
                    {totalActors === 1 ? 'Actor' : 'Actors'}
                  </span>
                </div>

                {hasMoreActors && (
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost d-inline-flex align-items-center gap-1"
                    style={{ transition: 'transform 0.16s ease' }}
                    onMouseDown={(e) => {
                      e.currentTarget.style.transform = 'scale(0.96)';
                    }}
                    onMouseUp={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                    onClick={() => setShowAllActors((prev) => !prev)}
                  >
                    <span>
                      {showAllActors
                        ? 'Show less'
                        : `Show all (${actorList.length})`}
                    </span>

                    <i
                      className={`bi bi-chevron-${showAllActors ? 'up' : 'down'}`}
                    />
                  </button>
                )}
              </div>

              {visibleActors.length > 0 ? (
                <div className="row g-2 g-md-3">
                  {visibleActors.map((actor, idx) => {
                    const cleanName = cleanActorName(
                      actor.Name ?? actor.name ?? actor
                    );

                    return (
                      <div
                        key={actor.ActorID ?? actor.id ?? `${cleanName}-${idx}`}
                        className="col-6 col-sm-4 col-md-3"
                      >
                        <div
                          className="d-flex align-items-center gap-2 p-2 rounded-3 h-100"
                          style={{
                            background: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid rgba(255, 255, 255, 0.08)'
                          }}
                        >
                          <div
                            className="d-flex align-items-center justify-content-center rounded-circle fw-semibold flex-shrink-0"
                            style={{
                              width: 34,
                              height: 34,
                              fontSize: '0.8rem',
                              background: 'rgba(13, 202, 240, 0.16)',
                              color: '#7ee7ff'
                            }}
                          >
                            {getInitials(cleanName)}
                          </div>

                          <span
                            className="small fw-medium text-truncate"
                            title={cleanName}
                          >
                            {cleanName}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-muted mb-0">
                  No actors information available.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section
          className="mt-5 pt-3"
          style={{
            clear: 'both',
            position: 'relative',
            zIndex: 2
          }}
        >
          <h3
            className="section-title mb-3"
            onClick={handleReviewTitleClick}
            title="Click to move"
            style={{
              cursor: 'pointer',
              userSelect: 'none',
              display: 'inline-block',
              transform: reviewTitleNudge
                ? 'translate(14px, -4px) scale(1.03)'
                : 'translate(0, 0) scale(1)',
              transition: 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)'
            }}
          >
            Reviews
          </h3>

          <div className="row g-4 align-items-start">
            <div className="col-lg-5">
              <form
                className="panel p-3"
                onSubmit={submitReview}
              >
                <label className="form-label" htmlFor="review-text">
                  Write a review
                </label>

                <textarea
                  id="review-text"
                  className="form-control mb-3"
                  rows="4"
                  placeholder={
                    isAuthed
                      ? 'Share your thoughts...'
                      : 'Log in to write a review'
                  }
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  disabled={!isAuthed}
                />

                {isAuthed ? (
                  <button
                    type="submit"
                    className="btn btn-accent"
                    disabled={!text.trim()}
                  >
                    Submit review
                  </button>
                ) : (
                  <Link
                    to="/login"
                    state={{ from: `/movies/${id}` }}
                    className="btn btn-accent"
                  >
                    Login to review
                  </Link>
                )}
              </form>
            </div>

            <div className="col-lg-7">
              {reviews.loading ? (
                <Loading text="Loading reviews..." />
              ) : reviews.error ? (
                <ErrorState
                  error={reviews.error}
                  onRetry={reviews.reload}
                />
              ) : !reviews.data.length ? (
                <Empty
                  icon="chat-square-text"
                  title="No reviews yet"
                  text="Be the first to review this movie."
                />
              ) : (
                reviews.data.map((rv) => (
                  <ReviewCard
                    key={rv.id}
                    review={rv}
                    own={
                      userId != null &&
                      String(rv.userId) === String(userId)
                    }
                    onSave={saveReview}
                    onDelete={setToDelete}
                  />
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {toDelete && (
        <div
          className="modal-backdrop-react"
          onClick={() => setToDelete(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content p-3">
              <h5>Delete review?</h5>

              <p className="text-muted">
                This action cannot be undone.
              </p>

              <div className="text-end">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setToDelete(null)}
                >
                  Cancel
                </button>{' '}

                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={confirmDelete}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
