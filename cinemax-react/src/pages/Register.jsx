import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Register() {
  const { register } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '', dateOfBirth: '' });
  const [err, setErr] = useState(null); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { await register(f); nav('/login', { state: { registered: true, email: f.email } }); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="container"><form className="panel auth-card" onSubmit={submit}>
      <h2 className="fw-bold">Create account</h2><p className="text-muted">Welcome to CineMax.</p>
      {err && <div className="alert alert-danger py-2">{err}</div>}
      <div className="mb-3"><label className="form-label" htmlFor="name">Name</label><input className="form-control" id="name" placeholder="Full name" required value={f.name} onChange={on('name')} /></div>
      <div className="mb-3"><label className="form-label" htmlFor="email">Email</label><input className="form-control" id="email" type="email" placeholder="you@example.com" required value={f.email} onChange={on('email')} /></div>
      <div className="mb-3"><label className="form-label" htmlFor="password">Password</label><input className="form-control" id="password" type="password" minLength={8} placeholder="At least 8 characters" required value={f.password} onChange={on('password')} /></div>
      <div className="mb-3"><label className="form-label" htmlFor="dob">Date of birth</label><input className="form-control" id="dob" type="date" required value={f.dateOfBirth} onChange={on('dateOfBirth')} /></div>
      <button className="btn btn-accent w-100 mb-3" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
      <p className="text-center text-muted mb-0">Already registered? <Link to="/login">Login</Link></p>
    </form></div>
  );
}
