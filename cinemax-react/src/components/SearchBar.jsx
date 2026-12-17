import { useEffect, useState } from 'react';
// Used in the Navbar (compact) and on the Movies page (full form with input-group).
export default function SearchBar({ initial = '', onSearch, compact = false, children }) {
  const [value, setValue] = useState(initial);
  useEffect(() => setValue(initial), [initial]);
  const submit = (e) => { e.preventDefault(); onSearch(value.trim()); };
  if (compact) return (
    <form className="d-flex me-lg-3 my-2 my-lg-0" onSubmit={submit} role="search">
      <input className="form-control form-control-sm" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Search movies..." aria-label="Search movies" />
    </form>
  );
  return (
    <form className="row g-2 mb-3" onSubmit={submit} role="search">
      <div className="col-md-8"><div className="input-group">
        <span className="input-group-text bg-transparent border-secondary text-info"><i className="bi bi-search" /></span>
        <input className="form-control" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Search by title..." />
        <button className="btn btn-accent">Search</button>
      </div></div>
      {children}
    </form>
  );
}
