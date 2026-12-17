import { useState } from 'react';
import Rating from './Rating';
export default function ReviewCard({ review, own, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(review.text);
  const [busy, setBusy] = useState(false);
  const save = async () => { setBusy(true); try { await onSave(review, text); setEditing(false); } finally { setBusy(false); } };
  return (
    <div className="review-card" data-review-id={review.id}>
      <div className="d-flex justify-content-between">
        <div className="d-flex gap-2 align-items-center">
          <span className="avatar">{review.author[0]?.toUpperCase()}</span>
          <div><b>{review.author}</b>{review.rating > 0 && <div><Rating readOnly value={Math.round(review.rating)} /></div>}</div>
        </div>
        {own && !editing && <div>
          <button className="btn btn-sm btn-ghost" onClick={() => setEditing(true)} aria-label="Edit review"><i className="bi bi-pencil" /></button>{' '}
          <button className="btn btn-sm btn-ghost" onClick={() => onDelete(review)} aria-label="Delete review"><i className="bi bi-trash" /></button>
        </div>}
      </div>
      {editing ? <div className="mt-2">
        <textarea className="form-control mb-2" rows="3" value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-sm btn-accent" disabled={busy || !text.trim()} onClick={save}>Save</button>{' '}
        <button className="btn btn-sm btn-ghost" onClick={() => { setText(review.text); setEditing(false); }}>Cancel</button>
      </div> : <p className="review-body mb-0 mt-2">{review.text}</p>}
    </div>
  );
}
