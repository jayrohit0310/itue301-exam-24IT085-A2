import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (token) return <Navigate to="/my-parcels" replace />;

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isRegistering) {
        await apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(form) });
      }
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password })
      });
      login({ customer: result.customer, token: result.token });
      navigate('/my-parcels');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-copy">
        <p className="eyebrow">COURIER BOOKING, MADE SIMPLE</p>
        <h1>Every parcel has a story. Follow yours.</h1>
        <p>Book deliveries and keep up with every step from your local hub to its destination.</p>
        <div className="route-illustration" aria-hidden="true"><span>●</span><i /><span>●</span></div>
      </section>
      <section className="panel auth-panel">
        <p className="eyebrow">{isRegistering ? 'CREATE AN ACCOUNT' : 'WELCOME BACK'}</p>
        <h2>{isRegistering ? 'Join SwiftParcel' : 'Sign in'}</h2>
        <form onSubmit={submit} className="form-stack">
          {isRegistering && <label>Full name<input name="name" value={form.name} onChange={update} autoComplete="name" required /></label>}
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required /></label>
          {isRegistering && <label>Phone (optional)<input name="phone" value={form.phone} onChange={update} autoComplete="tel" /></label>}
          <label>Password<input name="password" type="password" value={form.password} onChange={update} autoComplete={isRegistering ? 'new-password' : 'current-password'} minLength="8" required /></label>
          {error && <p className="inline-error" role="alert">{error}</p>}
          <button className="button button-primary" disabled={loading}>{loading ? 'Please wait…' : isRegistering ? 'Create account' : 'Sign in'}</button>
        </form>
        <button className="text-button" type="button" onClick={() => { setIsRegistering(!isRegistering); setError(''); }}>
          {isRegistering ? 'Already registered? Sign in' : 'New to SwiftParcel? Create an account'}
        </button>
      </section>
    </main>
  );
}
