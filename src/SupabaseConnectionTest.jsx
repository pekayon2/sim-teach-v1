
import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabaseClient';

export default function SupabaseConnectionTest() {
  const [connection, setConnection] = useState('checking');
  const [message, setMessage] = useState('Memeriksa koneksi...');
  const [authStatus, setAuthStatus] = useState('Memeriksa sesi...');
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    let active = true;

    async function checkConnection() {
      try {
        const url = import.meta.env.VITE_SUPABASE_URL;
        const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

        if (!url || !key) {
          throw new Error('URL atau Publishable Key belum tersedia.');
        }

        const response = await fetch(`${url}/auth/v1/health`, {
          headers: { apikey: key }
        });

        if (!response.ok) {
          throw new Error(`Server merespons dengan status ${response.status}.`);
        }

        if (active) {
          setConnection('connected');
          setMessage('Supabase berhasil diakses.');
        }
      } catch (error) {
        if (active) {
          setConnection('error');
          setMessage(error.message || 'Koneksi gagal.');
        }
      }
    }

    async function checkAuth() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error) {
        setAuthStatus('Gagal membaca sesi.');
      } else if (data.session?.user) {
        setAuthStatus('Sudah login');
        setUserEmail(data.session.user.email || '');
      } else {
        setAuthStatus('Belum login');
      }
    }

    checkConnection();
    checkAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!active) return;
        setAuthStatus(session ? 'Sudah login' : 'Belum login');
        setUserEmail(session?.user?.email || '');
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f1f5f9',
      padding: '32px 16px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{
        maxWidth: '600px',
        margin: '40px auto',
        background: 'white',
        padding: '28px',
        borderRadius: '16px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
      }}>
        <h1>SIM-Teach</h1>
        <h2>Pengujian Koneksi Supabase</h2>

        <hr />

        <h3>
          {connection === 'connected'
            ? '🟢 Terhubung'
            : connection === 'error'
            ? '🔴 Perlu diperiksa'
            : '🟡 Sedang memeriksa'}
        </h3>

        <p>{message}</p>

        <hr />

        <h3>Status Autentikasi Pengguna</h3>
        <p>{authStatus}</p>
        {userEmail && <p>Email: {userEmail}</p>}

        <p style={{ color: '#64748b', fontSize: '13px' }}>
          Halaman pengujian sementara SIM-Teach SDN Pekayon II.
        </p>
      </div>
    </div>
  );
}
