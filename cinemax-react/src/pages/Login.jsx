import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Login() {
  const { login } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const [f, setF] = useState({ email: loc.state?.email || '', password: '' });
  const [err, setErr] = useState(null); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr(null);
    try { await login(f.email, f.password); nav(loc.state?.from || '/', { replace: true }); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const on = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="container"><form className="panel auth-card" onSubmit={submit}>
      <h2 className="fw-bold">Sign in</h2><p className="text-muted">Welcome to CineMax.</p>
      {loc.state?.registered && <div className="alert alert-success py-2">Account created. Please sign in.</div>}
      {err && <div className="alert alert-danger py-2">{err}</div>}
      <div className="mb-3"><label className="form-label" htmlFor="email">Email</label><input className="form-control" id="email" type="email" placeholder="you@example.com" required value={f.email} onChange={on('email')} /></div>
      <div className="mb-3"><label className="form-label" htmlFor="password">Password</label><input className="form-control" id="password" type="password" placeholder="••••••••" required value={f.password} onChange={on('password')} /></div>
      <button className="btn btn-accent w-100 mb-3" disabled={busy}>{busy ? 'Signing in…' : 'Login'}</button>
      <p className="text-center text-muted mb-0">No account? <Link to="/register">Register</Link></p>
    </form></div>
  );
}
