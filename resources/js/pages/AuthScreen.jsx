import React, { useState } from 'react';
import axios from 'axios';
import { IconEye, IconEyeOff } from '../shared/core';

function AuthScreen({ onAuth }) {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [form, setForm] = useState({ email: '', password: '' });

    const submit = async (event) => {
        event.preventDefault();
        setError('');
        setLoading(true);
        try {
            const payload = { email: form.email, password: form.password };
            const { data } = await axios.post('/api/auth/login', payload);
            onAuth(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal autentikasi');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-shell">
            <div className="auth-bg-circle auth-bg-1" />
            <div className="auth-bg-circle auth-bg-2" />
            <form className="auth-card" onSubmit={submit}>
                <h2 className="auth-title">One Day One New Behavior</h2>
                <p className="auth-sub">Masuk ke akunmu</p>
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

                {error && <p className="error-msg">{error}</p>}

                <button type="submit" className="primary-btn" disabled={loading}>
                    {loading ? <span className="btn-spinner" /> : 'Masuk'}
                </button>
            </form>
        </div>
    );
}

export default AuthScreen;
