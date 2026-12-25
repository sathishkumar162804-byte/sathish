import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';

export default function AuthModal() {
  const { authModalOpen, closeAuthModal, authMode, setAuthMode, login, register } = useAuth();
  const { notify } = useShop();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const isLogin = authMode === 'login';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isLogin) {
        const user = await login(email, password);
        notify(`Welcome back, ${user.fullName.split(' ')[0]}!`, 'success');
      } else {
        const user = await register({ fullName, email, phone, password });
        notify(`Account created! Welcome, ${user.fullName.split(' ')[0]}.`, 'success');
      }
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setAuthMode('login');
    setEmail('demo@vastra.in');
    setPassword('Demo@123');
    setError('');
  };

  return (
    <div className="modal-backdrop" onClick={closeAuthModal}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" aria-label="Close" onClick={closeAuthModal}>
          <X size={20} />
        </button>

        <div style={{ marginBottom: 18 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 1.4,
              color: 'var(--pink)',
              textTransform: 'uppercase',
            }}
          >
            VASTRA Account
          </span>
          <h2 style={{ margin: '4px 0 4px', fontSize: 22, fontWeight: 800 }}>
            {isLogin ? 'Login to continue' : 'Create your account'}
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
            {isLogin
              ? 'Access your bag, wishlist, saved addresses & orders.'
              : 'Join for faster checkout, coupons & exclusive drops.'}
          </p>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <>
              <div className="form-field">
                <label>Full Name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Priya Nair"
                />
              </div>
              <div className="form-field">
                <label>Mobile Number (optional)</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                />
              </div>
            </>
          )}

          <div className="form-field">
            <label>Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="form-field">
            <label>Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isLogin ? 'Enter password' : 'Minimum 6 characters'}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div
          style={{
            marginTop: 14,
            padding: '10px 12px',
            background: 'var(--surface)',
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            fontSize: 12.5,
          }}
        >
          <span>
            Demo: <strong>demo@vastra.in</strong> / <strong>Demo@123</strong>
          </span>
          <button
            type="button"
            className="filter-clear-btn"
            onClick={fillDemo}
            style={{ whiteSpace: 'nowrap' }}
          >
            Auto-Fill
          </button>
        </div>

        <p style={{ textAlign: 'center', margin: '18px 0 0', fontSize: 13.5, color: 'var(--ink-secondary)' }}>
          {isLogin ? 'New to VASTRA? ' : 'Already have an account? '}
          <button
            type="button"
            style={{
              border: 'none',
              background: 'none',
              color: 'var(--pink)',
              fontWeight: 800,
              padding: 0,
            }}
            onClick={() => {
              setAuthMode(isLogin ? 'register' : 'login');
              setError('');
            }}
          >
            {isLogin ? 'Create Account' : 'Login'}
          </button>
        </p>
      </div>
    </div>
  );
}
