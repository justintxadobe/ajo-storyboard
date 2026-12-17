import { useState } from 'react';
import { PASSWORD_HASH } from './site-password.js';

const UNLOCK_KEY = 'ajo_unlock';

async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function isUnlocked() {
  if (import.meta.env.DEV) return true; // no password during `npm run dev`
  if (!PASSWORD_HASH) return false;
  try { return localStorage.getItem(UNLOCK_KEY) === PASSWORD_HASH; } catch { return false; }
}

const s = {
  page: {
    position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: '#1b1d22', color: '#f2f2f2', fontFamily: "'Source Sans 3', system-ui, sans-serif",
  },
  card: {
    width: 'min(360px, 90vw)', padding: '32px 28px', borderRadius: 12, background: '#26282e',
    boxShadow: '0 12px 40px rgba(0,0,0,0.45)', textAlign: 'center',
  },
  logo: { width: 40, height: 40, marginBottom: 12 },
  title: { fontSize: 22, fontWeight: 700, margin: '0 0 4px' },
  sub: { fontSize: 14, color: '#b8b8b8', margin: '0 0 22px' },
  input: {
    width: '100%', boxSizing: 'border-box', padding: '10px 12px', fontSize: 16, borderRadius: 8,
    border: '1px solid #4a4d55', background: '#1b1d22', color: '#f2f2f2', outline: 'none',
  },
  button: {
    width: '100%', marginTop: 12, padding: '10px 12px', fontSize: 16, fontWeight: 600, borderRadius: 8,
    border: 'none', background: '#eb1000', color: '#fff', cursor: 'pointer',
  },
  error: { color: '#ff8a80', fontSize: 14, marginTop: 12, minHeight: 18 },
};

export default function Gate({ children }) {
  const [unlocked, setUnlocked] = useState(isUnlocked);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (unlocked) return children;

  async function onSubmit(e) {
    e.preventDefault();
    if (!PASSWORD_HASH) { setError('No site password is set yet.'); return; }
    setBusy(true);
    try {
      const hash = await sha256(password);
      if (hash === PASSWORD_HASH) {
        try { localStorage.setItem(UNLOCK_KEY, hash); } catch { /* ignore */ }
        setUnlocked(true);
      } else {
        setError('Incorrect password.');
        setPassword('');
      }
    } catch {
      setError('This browser could not check the password.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={s.page}>
      <form style={s.card} onSubmit={onSubmit}>
        <img src="assets/adobe-logo.svg" alt="Adobe" style={s.logo} />
        <h1 style={s.title}>AJO Storyboard</h1>
        <p style={s.sub}>Enter the password to continue.</p>
        <input
          style={s.input}
          type="password"
          autoFocus
          autoComplete="current-password"
          aria-label="Password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setError(''); }}
        />
        <button style={s.button} type="submit" disabled={busy || !password}>
          {busy ? 'Checking…' : 'Unlock'}
        </button>
        <div style={s.error} role="alert">{error}</div>
      </form>
    </div>
  );
}
