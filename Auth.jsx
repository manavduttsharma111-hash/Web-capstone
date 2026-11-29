import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Auth({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError(''); setBusy(true);
    try { isRegister ? await register(form) : await login({ email: form.email, password: form.password }); navigate('/'); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <div className="auth-wrap"><div className="auth-card"><div className="brand big">✚ MediMate</div><p className="muted">Family medicine reminders, together.</p><h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
    <form onSubmit={submit}>
      {isRegister && <><label>Full name<input name="name" value={form.name} onChange={change} required /></label><label>Account role<select name="role" value={form.role} onChange={change}><option value="patient">Patient</option><option value="caregiver">Caregiver</option></select></label></>}
      <label>Email<input type="email" name="email" value={form.email} onChange={change} required /></label>
      <label>Password<input type="password" name="password" minLength="8" value={form.password} onChange={change} required /></label>
      {error && <p className="error">{error}</p>}<button disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</button>
    </form><p className="muted">{isRegister ? 'Already registered?' : 'New to MediMate?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create account'}</Link></p>
  </div></div>;
}
