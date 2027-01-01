
import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabaseClient';

export default function SupabaseAuthTest() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error) {
        setMessage('Gagal membaca sesi: ' + error.message);
      } else {
        setUser(data.session?.user || null);
      }
    }

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (active) {
          setUser(session?.user || null);
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) throw error;

      setUser(data.user);
      setPassword('');
      setMessage('Login Supabase Auth berhasil!');
    } catch (error) {
      setMessage('Login gagal: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      setUser(null);
      setMessage('Berhasil keluar dari sesi login.');
    } catch (error) {
      setMessage('Logout gagal: ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f1f5f9',
      padding: '32px 16px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        maxWidth: '460px',
        margin: '40px auto',
        background: '#fff',
        padding: '28px',
        borderRadius: '16px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
      }}>
        <h1>SIM-Teach</h1>
        <h2>Pengujian Login Supabase Auth</h2>
        <hr />

        {user ? (
          <>
            <h3 style={{ color: 'green' }}>
              Login berhasil
            </h3>
            <p>Pengguna: {user.email}</p>
            <p>User ID: {user.id}</p>
            <button
              onClick={handleLogout}
              disabled={loading}
              style={{
                padding: '12px 20px',
                background: '#dc2626',
                color: 'white',
                border: 0,
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              {loading ? 'Memproses...' : 'Logout'}
            </button>
          </>
        ) : (
          <form onSubmit={handleLogin}>
            <label>Email Operator</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email Operator"
              required
              autoComplete="username"
              style={{
                display: 'block',
                width: '100%',
                boxSizing: 'border-box',
                padding: '12px',
                margin: '8px 0 18px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px'
              }}
            />

            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              required
              autoComplete="current-password"
              style={{
                display: 'block',
                width: '100%',
                boxSizing: 'border-box',
                padding: '12px',
                margin: '8px 0 18px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px'
              }}
            />

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px',
                background: '#2563eb',
                color: 'white',
                border: 0,
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              {loading ? 'Memeriksa...' : 'Login Operator'}
            </button>
          </form>
        )}

        {message && (
          <p role="status" style={{ marginTop: '20px' }}>
            {message}
          </p>
        )}

        <hr />
        <small>
          Halaman pengujian sementara SIM-Teach SDN Pekayon II.
        </small>
      </div>
    </div>
  );
}
