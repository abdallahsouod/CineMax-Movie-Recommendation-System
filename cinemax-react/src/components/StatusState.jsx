import { Link } from 'react-router-dom';
export function Loading({ text = 'Loading movies...' }) {
  return <div className="state"><div className="spinner-border text-info" /><p>{text}</p></div>;
}
export function ErrorState({ error, onRetry }) {
  const needsLogin = error?.status === 401;
  return (
    <div className="alert alert-danger">
      {needsLogin ? 'Please log in to see this content.' : error?.message || 'Something went wrong.'}
      {needsLogin ? <Link className="btn btn-sm btn-ghost ms-2" to="/login">Login</Link>
        : onRetry && <button className="btn btn-sm btn-ghost ms-2" onClick={onRetry}>Retry</button>}
    </div>
  );
}
export function Empty({ icon = 'film', title, text, action }) {
  return <div className="empty"><i className={`bi bi-${icon}`} /><h4>{title}</h4>{text && <p>{text}</p>}{action}</div>;
}
