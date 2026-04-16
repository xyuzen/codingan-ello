import React, { useState, useEffect } from 'react';
import EntryGate from './EntryGate';
import ExitGate from './ExitGate';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, Bike, ReceiptText } from 'lucide-react';

// ─── Nav items ──────────────────────────────────────────────────────────────
const NAV_ITEMS = [
    {
        id: 'motor',
        label: 'Gate Motor',
        sub: 'Masuk · Roda Dua',
        icon: <Bike size={24} />,
        accentBg: 'var(--clr-primary)',
        component: <EntryGate key="motor" vehicleType="motor" />,
    },
    {
        id: 'mobil',
        label: 'Gate Mobil',
        sub: 'Masuk · Roda Empat',
        icon: <Car size={24} />,
        accentBg: 'var(--clr-primary)',
        component: <EntryGate key="mobil" vehicleType="mobil" />,
    },
    {
        id: 'exit',
        label: 'Gate Keluar',
        sub: 'Pembayaran & Struk',
        icon: <ReceiptText size={24} />,
        accentBg: 'var(--clr-primary)',
        component: <ExitGate key="exit" />,
    },
];

// ─── Clock ───────────────────────────────────────────────────────────────────
const LiveClock = () => {
    const [now, setNow] = useState(new Date());
    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(t);
    }, []);
    const pad = n => String(n).padStart(2, '0');
    return (
        <div className="glass-card" style={{ padding: '0.6rem 1.2rem', display: 'inline-block', borderRadius: '1rem', border: '1px solid var(--clr-border)', boxShadow: 'var(--shadow-md)', marginBottom: 0 }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)', letterSpacing: '0.05em', textAlign: 'right' }}>
                {now.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}
            </div>
            <div style={{ color: 'var(--clr-text-main)', fontWeight: '700', fontSize: '1.2rem', fontFamily: 'monospace' }}>
                {pad(now.getHours())}:{pad(now.getMinutes())}:{pad(now.getSeconds())}
            </div>
        </div>
    );
};

// ─── Main Component ──────────────────────────────────────────────────────────
const PetugasDashboard = () => {
    const [activeId, setActiveId] = useState('motor');
    const navigate = useNavigate();

    const activeItem = NAV_ITEMS.find(n => n.id === activeId);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <div className="admin-container" style={{ display: 'flex', gap: '2rem', marginTop: '2rem', minHeight: '600px', alignItems: 'flex-start', padding: '0 2rem' }}>

            {/* ═══════════════════════════ SIDEBAR ════════════════════════════ */}
            <div className="admin-sidebar glass-card no-print" style={{
                width: '280px',
                padding: '1.5rem',
                position: 'sticky',
                top: '2rem',
                alignSelf: 'flex-start',
                display: 'flex',
                flexDirection: 'column',
                minHeight: 'calc(100vh - 4rem)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.8rem' }}>
                    <img
                        src="/griyalogo.png"
                        alt="Logo"
                        style={{ width: '36px', height: '36px', objectFit: 'contain' }}
                    />
                    <div>
                        <h3 style={{ margin: 0, color: 'var(--clr-primary)', fontSize: '1.1rem', lineHeight: 1.2 }}>Dashboard Petugas</h3>
                        <div style={{ fontSize: '0.68rem', color: 'var(--clr-text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                            griya mart parking
                        </div>
                    </div>
                </div>

                {/* User info */}
                <div style={{ marginBottom: '1.5rem', padding: '0.75rem', background: 'var(--clr-input-bg)', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '0.75rem', border: '1px solid var(--clr-border)' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--clr-primary), #ff7b7b)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.1rem', color: 'white', flexShrink: 0 }}>
                        {(user.nama_lengkap || user.username || 'P')[0].toUpperCase()}
                    </div>
                    <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: '700', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.nama_lengkap || user.username || 'Petugas'}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-muted)', textTransform: 'capitalize' }}>ID: {user.username || '-'}</div>
                    </div>
                </div>

                <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                    {NAV_ITEMS.map(item => {
                        const isActive = activeId === item.id;
                        return (
                            <li key={item.id}>
                                <button
                                    className={`btn ${isActive ? 'btn-primary' : ''}`}
                                    style={{
                                        width: '100%',
                                        textAlign: 'left',
                                        background: isActive ? '' : 'transparent',
                                        color: isActive ? 'white' : 'var(--clr-text-main)',
                                        boxShadow: isActive ? '' : 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.8rem',
                                        padding: '0.8rem 1rem',
                                        marginTop: 0,
                                    }}
                                    onClick={() => setActiveId(item.id)}
                                >
                                    <span style={{ display: 'flex', alignItems: 'center', opacity: isActive ? 1 : 0.7 }}>{item.icon}</span>
                                    <div style={{ flex: 1, textAlign: 'left' }}>
                                        <div style={{ fontWeight: '700', fontSize: '0.95rem' }}>{item.label}</div>
                                        <div style={{ fontSize: '0.7rem', opacity: isActive ? 0.9 : 0.6, fontWeight: '400' }}>{item.sub}</div>
                                    </div>
                                    {isActive && (
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'white', flexShrink: 0 }} />
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>

                <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
                    <button className="btn btn-danger" style={{ width: '100%', marginTop: 0 }} onClick={handleLogout}>
                        Logout Session
                    </button>
                    <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.65rem', color: 'var(--clr-text-muted)' }}>
                        © {new Date().getFullYear()} GRIYA Smart Parking
                    </div>
                </div>
            </div>

            {/* ═══════════════════════════ MAIN CONTENT ════════════════════════ */}
            <div className="admin-content" style={{ flex: 1, maxWidth: '850px', display: 'flex', flexDirection: 'column' }}>
                <header className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: '800' }}>
                            <span style={{ color: 'var(--clr-primary)' }}>{activeItem?.icon}</span>
                            {activeItem?.label}
                        </h2>
                        <p style={{ margin: '0.2rem 0 0 0', color: 'var(--clr-text-muted)' }}>Loket operasional: {activeItem?.sub}</p>
                    </div>
                    <LiveClock />
                </header>

                <main style={{ flex: 1 }}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeId}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                        >
                            {activeItem?.component}
                        </motion.div>
                    </AnimatePresence>
                </main>
            </div>
        </div>
    );
};

export default PetugasDashboard;
