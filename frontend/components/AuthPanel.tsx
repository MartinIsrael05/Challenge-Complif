'use client';

import { FormEvent, useState } from 'react';
import { login, logout } from '@/lib/api';
import { clearAccessToken, clearUser, setAccessToken, setUser } from '@/lib/auth';
import { User } from '@/types';

interface AuthPanelProps {
  token: string;
  user: User | null;
  onAuthChange: (token: string, user: User | null) => void;
}

export function AuthPanel({ token, user, onAuthChange }: AuthPanelProps) {
  const [email, setEmail] = useState('admin@complif.local');
  const [password, setPassword] = useState('Complif123!');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await login(email, password);
      setAccessToken(response.accessToken);
      setUser(JSON.stringify(response.user));
      onAuthChange(response.accessToken, response.user);
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!token) return;
    try {
      await logout(token);
    } finally {
      clearAccessToken();
      clearUser();
      onAuthChange('', null);
    }
  };

  if (token && user) {
    return (
      <div className="auth-card">
        <div>
          <p className="auth-title">Session Active</p>
          <p className="auth-subtitle">
            {user.email} ({user.role})
          </p>
        </div>
        <button className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>
    );
  }

  return (
    <form className="auth-card" onSubmit={handleLogin}>
      <div>
        <p className="auth-title">Login</p>
        <p className="auth-subtitle">Use seeded credentials or your own user.</p>
      </div>
      <input
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        type="email"
        placeholder="Email"
        required
      />
      <input
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        type="password"
        placeholder="Password"
        required
      />
      {error ? <p className="error-text">{error}</p> : null}
      <button className="btn" type="submit" disabled={loading}>
        {loading ? 'Signing in...' : 'Login'}
      </button>
    </form>
  );
}
