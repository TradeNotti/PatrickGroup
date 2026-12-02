import { useState } from 'react';
import type { FormEvent } from 'react';
import nzeiLogo from '../assets/nzei-logo.png';
import { useAuth } from '../state/useAuth';

export function LoginScreen() {
  const { login, loginError } = useAuth();
  const [password, setPassword] = useState('');

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password) login.mutate(password);
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 24 }}>
      <img src={nzeiLogo} alt="Nzei" style={{ height: 44, width: 'auto', alignSelf: 'flex-start', marginBottom: 14 }} />
      <div style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 14, color: 'var(--color-accent-700)', marginBottom: 10 }}>
        Asili ya Ladha
      </div>
      <div style={{ fontSize: 13, color: 'color-mix(in srgb, var(--color-text) 55%, transparent)', marginBottom: 24 }}>
        Sign in to the management system
      </div>
      <form onSubmit={onSubmit}>
        <div className="field" style={{ marginBottom: 12 }}>
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            className="input"
            type="password"
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
          />
        </div>
        {loginError && (
          <div style={{ fontSize: 12, color: 'var(--color-accent)', marginBottom: 12 }}>{loginError}</div>
        )}
        <button type="submit" className="btn btn-primary btn-block" style={{ justifyContent: 'center' }} disabled={login.isPending || !password}>
          {login.isPending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </div>
  );
}
