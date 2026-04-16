import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../services/api';
import { motion } from 'framer-motion';
import { Car, Shield, MapPin } from 'lucide-react';

const Login = () => {
    const [credentials, setCredentials] = useState({ username: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const res = await loginUser(credentials);
        setLoading(false);

        if (res.success) {
            // Save user data to localStorage
            localStorage.setItem('user', JSON.stringify({
                id: res.data.id_user,
                username: res.data.username,
                role: res.data.role,
                nama_lengkap: res.data.nama_lengkap
            }));

            // Redirect based on role
            if (res.data.role === 'admin') {
                navigate('/admin');
            } else if (res.data.role === 'petugas') {
                navigate('/petugas');
            } else if (res.data.role === 'owner') {
                navigate('/owner');
            } else {
                setError('Role tidak dikenali.');
            }
        } else {
            setError(res.message || 'Login gagal.');
        }
    };

    return (
        <div className="login-container">
            {/* Left Side: Visual & Branding */}
            <div className="login-visual-side">
                
                {/* Background Glow Pulse (Framer Motion) */}
                <motion.div 
                    animate={{ scale: [1, 1.05, 1], opacity: [0.05, 0.08, 0.05] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                    style={{
                        position: 'absolute', top: '30%', left: '30%', transform: 'translate(-50%, -50%)',
                        width: '100%', maxWidth: '600px', height: '600px',
                        background: 'radial-gradient(circle, rgba(230, 28, 36, 1) 0%, transparent 60%)',
                        zIndex: 0, pointerEvents: 'none', borderRadius: '50%'
                    }}
                />
                <motion.div 
                    animate={{ scale: [1, 1.1, 1], opacity: [0.04, 0.06, 0.04] }}
                    transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                    style={{
                        position: 'absolute', top: '70%', left: '70%', transform: 'translate(-50%, -50%)',
                        width: '100%', maxWidth: '500px', height: '500px',
                        background: 'radial-gradient(circle, rgba(27, 170, 84, 1) 0%, transparent 60%)',
                        zIndex: 0, pointerEvents: 'none', borderRadius: '50%'
                    }}
                />

                {/* Floating Tech Icons */}
                <motion.div
                    animate={{ y: [0, -20, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ position: 'absolute', top: '20%', left: '15%', color: 'var(--clr-primary)', opacity: 0.6, zIndex: 0 }}
                >
                    <Car size={48} />
                </motion.div>
                <motion.div
                    animate={{ y: [0, -25, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                    style={{ position: 'absolute', top: '65%', left: '10%', color: 'var(--clr-success)', opacity: 0.4, zIndex: 0 }}
                >
                    <Shield size={40} />
                </motion.div>
                <motion.div
                    animate={{ y: [0, -15, 0] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                    style={{ position: 'absolute', top: '30%', right: '15%', color: 'var(--clr-primary)', opacity: 0.5, zIndex: 0 }}
                >
                    <MapPin size={44} />
                </motion.div>
                
                {/* Visual Content with Smooth Entrance */}
                <motion.div 
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    style={{ position: 'relative', zIndex: 1, padding: '2rem' }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '3rem' }}>
                        <img 
                            src="/griyalogo.png" 
                            alt="Griya Logo" 
                            style={{ width: '48px', height: '48px', objectFit: 'contain' }} 
                        />
                        <span style={{ fontSize: '2rem', fontWeight: '800', letterSpacing: '-0.05em' }}>
                            <span style={{ color: 'var(--clr-primary)' }}>griya</span>
                            <span style={{ color: 'var(--clr-success)' }}>mart</span>
                        </span>
                    </div>

                    <h1 style={{ fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: '800', lineHeight: '1.1', marginBottom: '1.5rem' }}>
                        Selamat Datang Kembali di <br />
                        <span className="text-gradient">Ekosistem Parkir</span>.
                    </h1>
                    <p style={{ color: 'var(--clr-text-muted)', fontSize: '1.2rem', maxWidth: '400px', lineHeight: '1.6' }}>
                        Akses sistem lintasan dan pemantauan khusus internal Griya Mart secara cerdas dan seketika.
                    </p>
                </motion.div>
                
                {/* Animated Scanning Line (Laser) */}
                <motion.div
                    animate={{ top: ['-10%', '110%'], opacity: [0, 0.8, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    style={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        height: '2px',
                        backgroundColor: 'var(--clr-primary)',
                        boxShadow: '0 0 15px 2px var(--clr-primary)',
                        zIndex: 0,
                        pointerEvents: 'none'
                    }}
                />

                {/* Optional Car animation at bottom of the visual side */}
                <div className="car-animation-container" style={{ borderBottom: 'none' }}>
                    <div className="car-wrapper">
                        <svg className="car-svg" width="100" height="40" viewBox="0 0 100 40">
                            <path d="M 15 25 L 15 15 Q 15 10 20 10 L 40 10 L 50 5 L 80 5 Q 85 5 85 15 L 85 25" />
                            <circle cx="25" cy="27" r="6" />
                            <circle cx="75" cy="27" r="6" />
                            <line x1="0" y1="27" x2="19" y2="27" />
                            <line x1="31" y1="27" x2="69" y2="27" />
                            <line x1="81" y1="27" x2="100" y2="27" />
                            <path d="M 45 10 L 52 10 L 60 5 L 45 5 Z" stroke="var(--clr-success)" fill="var(--clr-success)" opacity="0.5" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="login-form-side">
                <div className="glass-card animate-slide-up" style={{ width: '100%', maxWidth: '420px', padding: '3rem' }}>
                    <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Otorisasi Sistem</h2>
                        <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.95rem' }}>Silakan masuk menggunakan akun karyawan Anda.</p>
                    </div>

                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {error && (
                            <div className="alert alert-error" style={{ textAlign: 'center', padding: '0.75rem' }}>
                                {error}
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label">Username</label>
                            <input
                                type="text"
                                name="username"
                                className="form-input"
                                value={credentials.username}
                                onChange={handleChange}
                                placeholder="Masukkan username..."
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                name="password"
                                className="form-input"
                                value={credentials.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                required
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="btn btn-primary" 
                            disabled={loading} 
                            style={{ marginTop: '1rem', height: '48px', fontSize: '1.05rem', fontWeight: 'bold' }}
                        >
                            {loading ? 'Memeriksa...' : 'Login Sekarang'}
                        </button>
                    </form>

                    <p style={{ textAlign: 'center', marginTop: '2.5rem', fontSize: '0.85rem', color: 'var(--clr-text-muted)' }}>
                        &copy; {new Date().getFullYear()} GRIYA Smart Parking
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
