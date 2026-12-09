import { useState } from 'react';
import { useAuth } from '../AuthContext';
import Header from './Header';

export default function AuthForm() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const isLogin = mode === 'login';
  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(''); // the message is about the old input
  };

  // Highlight the field(s) the server message talks about
  const bad = {
    name: /\bname\b/i.test(error),
    email: /email/i.test(error),
    password: /password/i.test(error),
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(isLogin ? 'register' : 'login');
    setError('');
  };

  return (
    <>
      <Header />
      <section className="card auth-card">
        <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2>
        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLogin && (
            <input
              name="name"
              placeholder="Name"
              value={form.name}
              onChange={update}
              aria-invalid={bad.name}
              autoComplete="name"
              required
            />
          )}
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={update}
            aria-invalid={bad.email}
            autoComplete="email"
            required
          />
          <div className="pw-wrap">
            <input
              name="password"
              type={showPw ? 'text' : 'password'}
              placeholder="Password (min 6 characters)"
              value={form.password}
              onChange={update}
              aria-invalid={bad.password}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              minLength={6}
              required
            />
            <button
              type="button"
              className="pw-toggle"
              onClick={() => setShowPw(!showPw)}
              aria-pressed={showPw}
              aria-label={showPw ? 'Hide password' : 'Show password'}
            >
              {showPw ? 'Hide' : 'Show'}
            </button>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Please wait…' : isLogin ? 'Log in' : 'Sign up'}
          </button>
        </form>
        <p className="switch">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <button className="link" onClick={switchMode}>
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </section>
    </>
  );
}
