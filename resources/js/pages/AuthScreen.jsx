import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { IconEye, IconEyeOff } from '../shared/core';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';

function AuthScreen({ onAuth }) {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [mode, setMode] = useState('login');
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        department: '',
        position: '',
    });

    /**
     * After Google OAuth callback, Laravel redirects to /login#google_token=<jwt>
     * We pick it up here, fetch the user profile, and call onAuth.
     */
    useEffect(() => {
        const hash = window.location.hash;
        if (!hash) return;

        const params = new URLSearchParams(hash.slice(1));
        const googleToken = params.get('google_token');
        const googleError = params.get('google_error');

        // Clean the fragment from the URL
        window.history.replaceState(null, '', window.location.pathname + window.location.search);

        if (googleError) {
            setError(
                googleError === 'no_email'
                    ? 'Akun Google tidak memiliki email yang dapat digunakan.'
                    : 'Masuk dengan Google gagal. Silakan coba lagi.',
            );
            return;
        }

        if (!googleToken) return;

        setGoogleLoading(true);
        axios
            .get('/api/auth/me', { headers: { Authorization: `Bearer ${googleToken}` } })
            .then(({ data }) => onAuth({ token: googleToken, user: data }))
            .catch(() => setError('Gagal mengambil profil akun Google. Silakan coba lagi.'))
            .finally(() => setGoogleLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
            const payload = mode === 'register'
                ? {
                    name: form.name,
                    email: form.email,
                    password: form.password,
                    password_confirmation: form.password_confirmation,
                    department: form.department,
                    position: form.position,
                }
                : { email: form.email, password: form.password };
            const { data } = await axios.post(endpoint, payload);
            onAuth(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal autentikasi');
        } finally {
            setLoading(false);
        }
    };

    const isBusy = loading || googleLoading;

    return (
        <div className="auth-shell">
            <div className="auth-bg-circle auth-bg-1" />
            <div className="auth-bg-circle auth-bg-2" />
            <form className="auth-card" onSubmit={submit}>
                <h2 className="auth-title">One Day One New Behavior</h2>
                <p className="auth-sub">{mode === 'register' ? 'Buat akun lokal baru' : 'Masuk ke akunmu'}</p>

                {/* Register extra fields */}
                {mode === 'register' && (
                    <div className="field-group">
                        <label>Nama</label>
                        <input
                            required
                            type="text"
                            placeholder="Nama lengkap"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                    </div>
                )}

                <div className="field-group">
                    <label>Email</label>
                    <input
                        required
                        type="email"
                        placeholder="email@perusahaan.com"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                </div>

                <div className="field-group">
                    <label>Password</label>
                    <div className="password-field">
                        <input
                            required
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Masukkan password"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                        />
                        <button
                            type="button"
                            className="password-toggle-btn"
                            onClick={() => setShowPassword((prev) => !prev)}
                            title={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                        >
                            {showPassword ? <IconEyeOff /> : <IconEye />}
                        </button>
                    </div>
                </div>

                {mode === 'register' && (
                    <>
                        <div className="field-group">
                            <label>Konfirmasi Password</label>
                            <input
                                required
                                type="password"
                                placeholder="Ulangi password"
                                value={form.password_confirmation}
                                onChange={(e) => setForm({ ...form, password_confirmation: e.target.value })}
                            />
                        </div>
                        <div className="field-group">
                            <label>Department</label>
                            <input
                                type="text"
                                placeholder="Opsional"
                                value={form.department}
                                onChange={(e) => setForm({ ...form, department: e.target.value })}
                            />
                        </div>
                        <div className="field-group">
                            <label>Position</label>
                            <input
                                type="text"
                                placeholder="Opsional"
                                value={form.position}
                                onChange={(e) => setForm({ ...form, position: e.target.value })}
                            />
                        </div>
                    </>
                )}

                {error && <p className="error-msg">{error}</p>}

                {/* Primary submit button */}
                <button type="submit" className="primary-btn" disabled={isBusy}>
                    {loading ? <span className="btn-spinner" /> : mode === 'register' ? 'Create Account' : 'Masuk'}
                </button>

                {/* Google Sign-In — below the Masuk button, login mode only */}
                {mode === 'login' && (
                    <>
                        <div className="auth-divider">
                            <span>atau</span>
                        </div>
                        <GoogleSignInButton disabled={isBusy} />
                    </>
                )}

                <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                        setError('');
                        setMode((prev) => (prev === 'register' ? 'login' : 'register'));
                    }}
                    disabled={isBusy}
                >
                    {mode === 'register' ? 'Sudah punya akun? Masuk' : 'Create Account'}
                </button>
            </form>
        </div>
    );
}

export default AuthScreen;
