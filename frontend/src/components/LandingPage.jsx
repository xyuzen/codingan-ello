import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Car, Shield, MapPin, Users, Activity, FileBarChart,
    Camera, QrCode, CreditCard, Mail, Phone,
    Zap, Star, Clock, Cpu, Layers, Wifi, Database
} from 'lucide-react';

const InstagramIcon = ({ size, color }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>);
const FacebookIcon = ({ size, color }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>);
const TwitterIcon = ({ size, color }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" /></svg>);

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div style={{ backgroundColor: 'var(--clr-bg)', minHeight: '100vh', color: 'var(--clr-text-main)' }}>
            {/* Navbar */}
            <nav className="landing-navbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <img
                        src="/griyalogo.png"
                        alt="Griya Logo"
                        style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                    />
                    <span style={{ fontSize: '1.5rem', fontWeight: '800', tracking: '-0.05em' }}>
                        <span style={{ color: 'var(--clr-primary)' }}>griya</span>
                        <span style={{ color: 'var(--clr-success)' }}>mart</span>
                        <span style={{ color: 'var(--clr-text-muted)', fontSize: '1rem', marginLeft: '0.5rem', fontWeight: '500' }}>Parking</span>
                    </span>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div className="no-print" style={{ display: 'flex', gap: '1.5rem', marginRight: '1rem', color: 'var(--clr-text-muted)', fontWeight: '500', fontSize: '0.95rem' }}>
                        <span style={{ cursor: 'pointer' }} onClick={() => document.getElementById('beranda').scrollIntoView({ behavior: 'smooth' })}>Beranda</span>
                        <span style={{ cursor: 'pointer' }} onClick={() => document.getElementById('fitur').scrollIntoView({ behavior: 'smooth' })}>Fitur</span>
                        <span style={{ cursor: 'pointer' }} onClick={() => document.getElementById('tentang').scrollIntoView({ behavior: 'smooth' })}>Tentang Kami</span>
                        <span style={{ cursor: 'pointer' }} onClick={() => document.getElementById('alur-kerja').scrollIntoView({ behavior: 'smooth' })}>Alur Kerja</span>
                    </div>
                    <button
                        className="btn btn-primary"
                        style={{ margin: 0, padding: '0.6rem 1.5rem', width: 'auto', borderRadius: '2rem' }}
                        onClick={() => navigate('/login')}
                    >
                        Login Sistem
                    </button>
                </div>
            </nav>

            {/* Hero Section */}
            <section id="beranda" className="landing-hero" style={{ position: 'relative', overflow: 'hidden' }}>

                {/* Background Glow Pulse (Framer Motion) */}
                <motion.div
                    animate={{ scale: [1, 1.05, 1], opacity: [0.05, 0.08, 0.05] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                    style={{
                        position: 'absolute', top: '30%', left: '30%', transform: 'translate(-50%, -50%)',
                        width: '100%', maxWidth: '600px', height: '600px',
                        background: 'radial-gradient(circle, rgba(230, 28, 36, 1) 0%, transparent 60%)',
                        zIndex: -1, pointerEvents: 'none', borderRadius: '50%'
                    }}
                />
                <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.04, 0.06, 0.04] }}
                    transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                    style={{
                        position: 'absolute', top: '70%', left: '70%', transform: 'translate(-50%, -50%)',
                        width: '100%', maxWidth: '500px', height: '500px',
                        background: 'radial-gradient(circle, rgba(27, 170, 84, 1) 0%, transparent 60%)',
                        zIndex: -1, pointerEvents: 'none', borderRadius: '50%'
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

                {/* Smooth Entrance for Hero Content */}
                <motion.div
                    className="hero-content"
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    style={{ position: 'relative', zIndex: 1 }}
                >
                    <h1 className="hero-title">
                        All in One <span className="text-gradient">Parking Solution</span>
                        <br />Untuk Operasional Maksimal
                    </h1>
                    <p className="hero-subtitle">
                        Telah diimplementasikan untuk GRIYA Mart menghadirkan sistem parkir otomatis, efisien, dan terintegrasi dalam satu platform eksklusif.
                    </p>
                    <div className="hero-cta">
                        <button
                            className="btn btn-primary"
                            style={{ margin: 0, width: 'auto', padding: '1rem 2.5rem', borderRadius: '3rem', fontSize: '1.1rem' }}
                            onClick={() => navigate('/login')}
                        >
                            Akses Dashboard
                        </button>
                        <button
                            className="btn btn-outline"
                            style={{ margin: 0, width: 'auto', padding: '1rem 2.5rem', borderRadius: '3rem', fontSize: '1.1rem' }}
                        >
                            Konsultasi Sekarang
                        </button>
                    </div>
                </motion.div>

                {/* Additional Hero Decorations */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                    style={{ position: 'absolute', top: '10%', right: '5%', color: 'var(--clr-success)', opacity: 0.1, zIndex: 0 }}
                >
                    <Cpu size={120} />
                </motion.div>
                <motion.div
                    animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ position: 'absolute', bottom: '20%', right: '10%', color: 'var(--clr-primary)', opacity: 0.15, zIndex: 0 }}
                >
                    <Database size={80} />
                </motion.div>

                {/* Animated Car passing by */}
                <div className="car-animation-container no-print">
                    <div className="car-wrapper">
                        <svg className="car-svg" width="120" height="40" viewBox="0 0 120 40">
                            <path d="M15 30 L10 20 L25 10 L65 10 L85 20 L110 20 C113 20 115 22 115 25 L115 30 Z" fill="rgba(230,28,36,0.1)" />
                            <circle cx="30" cy="30" r="6" fill="#151515" stroke="var(--clr-primary)" />
                            <circle cx="90" cy="30" r="6" fill="#151515" stroke="var(--clr-primary)" />
                            <path d="M30 12 L60 12 L75 20 L30 20 Z" fill="rgba(255,255,255,0.1)" stroke="none" />
                        </svg>
                    </div>
                </div>
            </section>

            {/* Fitur Section */}
            <section id="fitur" style={{ padding: '6rem 2rem', position: 'relative', zIndex: 1, overflow: 'hidden' }}>
                {/* Section Decorations */}
                <motion.div
                    animate={{ y: [0, 40, 0], rotate: [0, 10, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ position: 'absolute', top: '10%', left: '2%', color: 'var(--clr-primary)', opacity: 0.05, zIndex: -1 }}
                >
                    <Zap size={180} />
                </motion.div>
                <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ position: 'absolute', bottom: '10%', right: '5%', color: 'var(--clr-success)', opacity: 0.05, zIndex: -1 }}
                >
                    <Star size={150} />
                </motion.div>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Fitur <span className="text-gradient">Unggulan</span></h2>
                        <p style={{ color: 'var(--clr-text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
                            Platform kami didesain khusus untuk memenuhi berbagai skala operasional parkir modern.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                        {[
                            {
                                icon: <Users size={32} />,
                                title: "Sistem Multihak Akses",
                                desc: "Mendukung pemisahan role lengkap antara Admin, Petugas Lapangan, dan Pihak Manajemen (Owner) dengan aman.",
                                color: "var(--clr-primary)"
                            },
                            {
                                icon: <Activity size={32} />,
                                title: "Live Tracking Area",
                                desc: "Pemantauan ketersediaan slot kapasitas parkir yang tersinkronisasi murni secara real-time dari sirkulasi kendaraan.",
                                color: "var(--clr-success)"
                            },
                            {
                                icon: <FileBarChart size={32} />,
                                title: "Laporan Cerdas",
                                desc: "Perekaman log aktivitas petugas tanpa celah, manajemen member, serta cetak laporan pendapatan otomatis.",
                                color: "linear-gradient(45deg, var(--clr-primary), var(--clr-success))"
                            },
                            {
                                icon: <Camera size={32} />,
                                title: "Validasi Kamera AI",
                                desc: "Sistem 'One-Tap' yang menangkap foto kendaraan saat masuk untuk verifikasi keamanan ketat di gate keluar.",
                                color: "var(--clr-primary)"
                            },
                            {
                                icon: <QrCode size={32} />,
                                title: "Tiket QR Efisien",
                                desc: "Karcis parkir modern dengan kode QR unik untuk mempercepat proses identifikasi dan pembayaran di loket.",
                                color: "var(--clr-success)"
                            },
                            {
                                icon: <CreditCard size={32} />,
                                title: "Multi Metode Bayar",
                                desc: "Mendukung berbagai metode pembayaran mulai dari Tunai, QRIS, hingga Debit untuk kenyamanan pelanggan.",
                                color: "linear-gradient(45deg, var(--clr-success), var(--clr-primary))"
                            }
                        ].map((f, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                viewport={{ once: true }}
                                className="glass-card glow-card"
                                style={{ padding: '2.5rem 2rem', textAlign: 'center' }}
                            >
                                <div style={{
                                    width: '64px', height: '64px', borderRadius: '16px',
                                    background: f.color, display: 'flex', alignItems: 'center',
                                    justifyContent: 'center', margin: '0 auto 1.5rem', color: 'white'
                                }}>
                                    {f.icon}
                                </div>
                                <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>{f.title}</h3>
                                <p style={{ color: 'var(--clr-text-muted)', lineHeight: '1.6', fontSize: '0.95rem' }}>{f.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Tentang Kami Section */}
            <section id="tentang" style={{ padding: '6rem 2rem', backgroundColor: 'rgba(255,255,255,0.02)', borderTop: '1px solid var(--clr-border)', position: 'relative', overflow: 'hidden' }}>
                {/* Section Decorations */}
                <motion.div
                    animate={{ x: [-20, 20, -20] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ position: 'absolute', top: '20%', right: '2%', color: 'var(--clr-primary)', opacity: 0.03, zIndex: 0 }}
                >
                    <Clock size={200} />
                </motion.div>
                <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                    style={{ position: 'absolute', bottom: '15%', left: '5%', color: 'var(--clr-success)', opacity: 0.03, zIndex: 0 }}
                >
                    <Wifi size={160} />
                </motion.div>
                <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '4rem', alignItems: 'center' }}>
                    <div style={{ flex: '1 1 400px', position: 'relative' }}>
                        <div className="premium-badge">
                            <div style={{ width: '100%', height: '300px', backgroundColor: 'rgba(21, 21, 21, 0.4)', borderRadius: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px dashed rgba(255,255,255,0.1)' }}>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <img
                                        src="/griyalogo.png"
                                        alt="Griya Logo Large"
                                        className="logo-pulse"
                                        style={{ width: '140px', height: '140px', objectFit: 'contain' }}
                                    />
                                </div>
                                <h3 style={{ color: 'var(--clr-text-main)', fontSize: '1.5rem' }}>GRIYA Mart</h3>
                                <p style={{ color: 'var(--clr-text-muted)', fontWeight: '500' }}>Pusat Perbelanjaan Terpadu</p>
                            </div>
                        </div>
                        {/* Blob backdrop animated */}
                        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', top: '-10%', left: '-10%', width: '150px', height: '150px', background: 'var(--clr-primary)', filter: 'blur(80px)', zIndex: 0 }} />
                        <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '150px', height: '150px', background: 'var(--clr-success)', filter: 'blur(80px)', zIndex: 0 }} />
                    </div>

                    <div style={{ flex: '1 1 500px' }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Ekosistem Terintegrasi untuk <span style={{ color: 'var(--clr-primary)' }}>GRIYA Mart</span>.</h2>
                        <p style={{ color: 'var(--clr-text-muted)', fontSize: '1.1rem', marginBottom: '1.5rem', lineHeight: '1.8' }}>
                            Seiring bertumbuhnya trafik pelanggan di Griya Mart, pengelolaan tata letak parkir konvensional menjadi tidak lagi memadai. Atrean loket, kehilangan karcis, dan redudansi data adalah masalah klasik yang sering kami jumpai.
                        </p>
                        <p style={{ color: 'var(--clr-text-muted)', fontSize: '1.1rem', marginBottom: '2rem', lineHeight: '1.8' }}>
                            Oleh sebab itu, kami melahirkan <strong>GRIYA Smart Parking</strong>—Sebuah solusi inovatif dan mutakhir berbasis web. Dibangun dengan sistem terpusat, pengurus (Petugas) kini dapat memperlancar antrean registrasi kendaraan masuk/keluar melalui portal otomatis, sementara Manajemen mengawasi putaran pendapatan hanya dari ujung jari.
                        </p>
                        <button className="btn btn-outline" style={{ borderRadius: '2rem', padding: '0.8rem 2rem' }} onClick={() => navigate('/login')}>Coba Kemudahan Ini</button>
                    </div>
                </div>
            </section>

            {/* Alur Kerja Section */}
            <section id="alur-kerja" style={{ padding: '6rem 2rem', position: 'relative', zIndex: 1, backgroundColor: 'var(--clr-surface)', overflow: 'hidden' }}>
                {/* Section Decorations */}
                <motion.div
                    animate={{ scale: [0.8, 1, 0.8], opacity: [0.02, 0.05, 0.02] }}
                    transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
                    style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--clr-primary)', zIndex: 0 }}
                >
                    <Layers size={400} />
                </motion.div>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                        <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Alur Kerja <span className="text-gradient">Aplikasi</span></h2>
                        <p style={{ color: 'var(--clr-text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
                            Proses parkir yang cepat, aman, dan transparan dari awal masuk hingga keluar area GRIYA Mart.
                        </p>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                        {[
                            { step: "01", title: "Pencatatan Masuk", desc: "Petugas mencetak tiket parkir (berisi QR Code unik) sekaligus mencatat waktu kedatangan.", icon: <Camera size={32} /> },
                            { step: "02", title: "Sinkronisasi Kuota", desc: "Sistem secara otomatis memotong slot ketersediaan parkir untuk menjaga ketepatan kapasitas.", icon: <Activity size={32} /> },
                            { step: "03", title: "Pemantauan Keamanan", desc: "Kondisi di area parkir terjaga dengan pencatatan log aktivitas petugas yang terekam otomatis.", icon: <Shield size={32} /> },
                            { step: "04", title: "Validasi Keluar", desc: "Saat keluar, petugas memindai tiket (QR Code) untuk memberhentikan waktu dan menghitung tarif.", icon: <QrCode size={32} /> },
                            { step: "05", title: "Pembayaran Terpadu", desc: "Penyelesaian transaksi pembayaran pengunjung di gerbang, merilis kembali slot kapasitas parkir.", icon: <CreditCard size={32} /> },
                            { step: "06", title: "Laporan & Analitik", desc: "Seluruh riwayat pendapatan langsung tersaji di dasbor rekapitulasi untuk dievaluasi Owner.", icon: <FileBarChart size={32} /> }
                        ].map((item, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.15 }}
                                viewport={{ once: true }}
                                className="glass-card glow-card"
                                style={{ position: 'relative', padding: '2.5rem 2rem', borderRadius: '1.5rem', textAlign: 'center', overflow: 'hidden' }}
                            >
                                <div className="neon-text-bg" style={{ fontSize: '6rem', fontWeight: '900', position: 'absolute', top: '-10px', right: '-10px', lineHeight: '1', zIndex: 0 }}>{item.step}</div>
                                <div style={{ margin: '0 auto 1.5rem', width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(230,28,36,0.1)', color: 'var(--clr-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
                                    {item.icon}
                                </div>
                                <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem', position: 'relative', zIndex: 1 }}>{item.title}</h3>
                                <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.95rem', lineHeight: '1.6', position: 'relative', zIndex: 1 }}>{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            <footer style={{
                borderTop: '1px solid var(--clr-border)',
                backgroundColor: 'var(--clr-surface)',
                padding: '4rem 2rem 2rem',
                position: 'relative',
                zIndex: 1
            }}>
                <div className="footer-top-glow"></div>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '4rem', marginBottom: '4rem' }}>

                        {/* Column 1: Brand */}
                        <div style={{ flex: '1.5' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem' }}>
                                <img src="/griyalogo.png" alt="Griya Logo" style={{ width: '40px', height: '40px' }} />
                                <span style={{ fontSize: '1.3rem', fontWeight: '800' }}>
                                    <span style={{ color: 'var(--clr-primary)' }}>griya</span><span style={{ color: 'var(--clr-success)' }}>mart</span>
                                </span>
                            </div>
                            <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
                                Solusi manajemen parkir terintegrasi yang dirancang khusus untuk efisiensi operasional dan kenyamanan pelanggan di ekosistem Griya Mart.
                            </p>
                        </div>

                        {/* Column 2: Navigation */}
                        <div>
                            <h4 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--clr-text-main)' }}>Navigasi</h4>
                            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.95rem' }}>
                                <li style={{ color: 'var(--clr-text-muted)', cursor: 'pointer' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Beranda</li>
                                <li style={{ color: 'var(--clr-text-muted)', cursor: 'pointer' }} onClick={() => document.getElementById('fitur').scrollIntoView({ behavior: 'smooth' })}>Fitur Unggulan</li>
                                <li style={{ color: 'var(--clr-text-muted)', cursor: 'pointer' }} onClick={() => document.getElementById('tentang').scrollIntoView({ behavior: 'smooth' })}>Tentang Kami</li>
                                <li style={{ color: 'var(--clr-text-muted)', cursor: 'pointer' }} onClick={() => document.getElementById('alur-kerja').scrollIntoView({ behavior: 'smooth' })}>Alur Kerja</li>
                                <li style={{ color: 'var(--clr-text-muted)', cursor: 'pointer' }} onClick={() => navigate('/login')}>Login Petugas</li>
                            </ul>
                        </div>

                        {/* Column 3: Contact */}
                        <div>
                            <h4 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--clr-text-main)' }}>Kontak Kami</h4>
                            <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1.2rem', fontSize: '0.9rem' }}>
                                <li style={{ display: 'flex', gap: '0.8rem', color: 'var(--clr-text-muted)' }}>
                                    <MapPin size={18} style={{ color: 'var(--clr-primary)', flexShrink: 0 }} />
                                    <span>Jl. Pusat Terpadu No. 123, Griya Mart Plaza, Indonesia</span>
                                </li>
                                <li style={{ display: 'flex', gap: '0.8rem', color: 'var(--clr-text-muted)' }}>
                                    <Phone size={18} style={{ color: 'var(--clr-primary)', flexShrink: 0 }} />
                                    <span>(021) 888-PARKING</span>
                                </li>
                                <li style={{ display: 'flex', gap: '0.8rem', color: 'var(--clr-text-muted)' }}>
                                    <Mail size={18} style={{ color: 'var(--clr-primary)', flexShrink: 0 }} />
                                    <span>support@griyamart.com</span>
                                </li>
                            </ul>
                        </div>

                        {/* Column 4: Social */}
                        <div>
                            <h4 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--clr-text-main)' }}>Ikuti Kami</h4>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                {[
                                    { icon: InstagramIcon, name: 'Instagram' },
                                    { icon: FacebookIcon, name: 'Facebook' },
                                    { icon: TwitterIcon, name: 'Twitter' }
                                ].map((item, idx) => {
                                    const Icon = item.icon;
                                    if (!Icon) return null; // Pengaman agar tidak blank jika ikon tidak ditemukan
                                    return (
                                        <div key={idx} style={{
                                            width: '40px', height: '40px', borderRadius: '50%',
                                            backgroundColor: 'rgba(255,255,255,0.05)', display: 'flex',
                                            alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                                            transition: 'background 0.3s ease'
                                        }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--clr-primary)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}>
                                            <Icon size={20} color="white" />
                                        </div>
                                    );
                                })}
                            </div>
                            <div style={{ marginTop: '2rem' }}>
                                <p style={{ fontSize: '0.8rem', color: 'var(--clr-text-muted)', marginBottom: '0.5rem' }}>Eksklusif untuk:</p>
                                <div style={{ border: '1px solid var(--clr-border)', padding: '0.5rem 1rem', borderRadius: '0.5rem', display: 'inline-block', fontSize: '0.9rem', fontWeight: 'bold' }}>
                                    OFFICIAL PARTNER
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Bar */}
                    <div style={{
                        borderTop: '1px solid var(--clr-border)',
                        paddingTop: '2rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '1rem',
                        alignItems: 'center'
                    }}>
                        <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>
                            &copy; {new Date().getFullYear()} <span style={{ color: 'var(--clr-primary)', fontWeight: 'bold' }}>GRIYAMART</span> Parking System. Hak Cipta Dilindungi.
                        </p>
                        <div style={{ display: 'flex', gap: '2rem', fontSize: '0.85rem', color: 'var(--clr-text-muted)' }}>
                            <span style={{ cursor: 'pointer' }}>Kebijakan Privasi</span>
                            <span style={{ cursor: 'pointer' }}>Syarat & Ketentuan</span>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
