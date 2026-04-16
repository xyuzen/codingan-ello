import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, X, Activity, Cpu, Database, Info, Settings, ShieldAlert, Cctv } from 'lucide-react';

const AdminMonitoring = ({ areas }) => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [selectedCamera, setSelectedCamera] = useState(null);
    const [techStats, setTechStats] = useState({ fps: 30.00, bitrate: 4.5 });

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
            // Randomly flicker tech stats for realism
            setTechStats({
                fps: (29.9 + Math.random() * 0.2).toFixed(2),
                bitrate: (4.2 + Math.random() * 0.8).toFixed(1)
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatTime = (date) => {
        return date.toLocaleTimeString('id-ID', { hour12: false });
    };

    const formatDate = (date) => {
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    const getPlaceholder = (id) => {
        const seeds = [
            'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1545179605-1296651e9d43?auto=format&fit=crop&q=80&w=800'
        ];
        return seeds[id % seeds.length];
    };

    return (
        <div className="animation-fade-in" style={{ position: 'relative' }}>
            {/* Header Monitoring */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                    <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Cctv className="color-primary" size={28} /> Monitoring Area Live
                    </h2>
                    <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>Visualisasi pengawasan area parkir secara real-time.</p>
                </div>
                <div className="glass-card" style={{ padding: '0.5rem 1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div className="rec-dot"></div>
                        <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>SYSTEM LIVE</span>
                    </div>
                    <div style={{ borderLeft: '1px solid var(--clr-border)', paddingLeft: '1rem', fontFamily: 'monospace' }}>
                        {formatDate(currentTime)} | {formatTime(currentTime)}
                    </div>
                </div>
            </div>

            {/* Camera Grid */}
            <div className="cctv-grid">
                {areas.map((area, index) => {
                    const percent = Math.min(100, Math.round((area.terisi / area.kapasitas) * 100));
                    const isFull = percent >= 90;

                    return (
                        <motion.div 
                            key={area.id_area} 
                            className="cctv-camera"
                            whileHover={{ scale: 1.02 }}
                            onClick={() => setSelectedCamera({ ...area, index })}
                            style={{ cursor: 'zoom-in' }}
                        >
                            <div className="cctv-scanline"></div>
                            <div className="cctv-overlay"></div>
                            
                            <img src={getPlaceholder(index)} alt={area.nama_area} className="cctv-feed" />

                            <div className="cctv-header">
                                <div className="cctv-tag">CAM_{index + 1} // {area.nama_area.toUpperCase()}</div>
                                <div className="cctv-rec"><div className="rec-dot"></div>REC</div>
                            </div>

                            <div className="cctv-footer">
                                <div className="cctv-stats">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                                        <div style={{ color: '#fff', fontSize: '0.75rem', fontWeight: 'bold' }}>SLOTS</div>
                                        <div style={{ width: '60px', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                                            <div style={{ width: `${percent}%`, height: '100%', background: isFull ? 'var(--clr-primary)' : 'var(--clr-success)' }}></div>
                                        </div>
                                        <div style={{ color: isFull ? 'var(--clr-primary)' : 'var(--clr-success)', fontSize: '0.85rem', fontWeight: 'bold', fontFamily: 'monospace' }}>
                                            {area.terisi}/{area.kapasitas}
                                        </div>
                                    </div>
                                </div>
                                <div className="cctv-time">{formatTime(currentTime)}</div>
                            </div>

                            {/* Corner Borders */}
                            <div style={{ position: 'absolute', top: 0, left: 0, width: '20px', height: '20px', borderTop: '2px solid rgba(255,255,255,0.3)', borderLeft: '2px solid rgba(255,255,255,0.3)' }}></div>
                            <div style={{ position: 'absolute', bottom: 0, right: 0, width: '20px', height: '20px', borderBottom: '2px solid rgba(255,255,255,0.3)', borderRight: '2px solid rgba(255,255,255,0.3)' }}></div>
                            
                            {/* Hover Hint */}
                            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: '0.3s' }} className="hover-hint">
                                <div style={{ background: 'rgba(0,0,0,0.6)', padding: '0.6rem 1.2rem', borderRadius: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', backdropFilter: 'blur(4px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                                    <Maximize2 size={16} /> <span>Perbesar Kamera</span>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Modal Fullscreen Monitor */}
            <AnimatePresence>
                {selectedCamera && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            backgroundColor: 'rgba(0,0,0,0.95)',
                            zIndex: 2000,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '2rem',
                            backdropFilter: 'blur(10px)'
                        }}
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            className="cctv-camera"
                            style={{ width: '100%', maxWidth: '1200px', height: 'auto', border: '1px solid rgba(255,255,255,0.1)', cursor: 'default' }}
                        >
                            <div className="cctv-scanline" style={{ animationDuration: '4s' }}></div>
                            <div className="cctv-overlay"></div>
                            
                            <img 
                                src={getPlaceholder(selectedCamera.index)} 
                                alt={selectedCamera.nama_area} 
                                style={{ width: '100%', display: 'block', opacity: 0.8 }} 
                            />

                            {/* Header Pro Stats */}
                            <div className="cctv-header" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <div className="cctv-tag" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
                                        STREAM: CAM_{selectedCamera.id_area} // AREA: {selectedCamera.nama_area.toUpperCase()}
                                    </div>
                                    <div className="cctv-tag" style={{ borderLeftColor: 'var(--clr-success)', color: 'var(--clr-success)' }}>
                                        SIGNAL: EXCELLENT (98%)
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <div className="cctv-rec" style={{ fontSize: '1.1rem' }}>
                                        <div className="rec-dot" style={{ width: '12px', height: '12px' }}></div>
                                        LIVE RECORDING
                                    </div>
                                    <button 
                                        onClick={() => setSelectedCamera(null)}
                                        style={{ background: 'rgba(255,255,255,0.1)', border: 'none', padding: '0.5rem', borderRadius: '50%', color: '#fff', cursor: 'pointer' }}
                                    >
                                        <X size={24} />
                                    </button>
                                </div>
                            </div>

                            {/* Center Aim decoration */}
                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.2 }}>
                                <div style={{ width: '40px', height: '2px', background: '#fff', position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}></div>
                                <div style={{ height: '40px', width: '2px', background: '#fff', position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}></div>
                            </div>

                            {/* Side Tech Info Panel */}
                            <div style={{ position: 'absolute', left: '1.5rem', bottom: '50%', transform: 'translateY(50%)', display: 'flex', flexDirection: 'column', gap: '1.5rem', zIndex: 10 }}>
                                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', fontWeight: 'bold' }}>
                                    <div style={{ marginBottom: '0.3rem' }}>BITRATE</div>
                                    <div style={{ color: '#fff', fontSize: '1rem', fontFamily: 'monospace' }}>{techStats.bitrate} Mbps</div>
                                </div>
                                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', fontWeight: 'bold' }}>
                                    <div style={{ marginBottom: '0.3rem' }}>FPS</div>
                                    <div style={{ color: '#fff', fontSize: '1rem', fontFamily: 'monospace' }}>{techStats.fps} Hz</div>
                                </div>
                                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', fontWeight: 'bold' }}>
                                    <div style={{ marginBottom: '0.3rem' }}>ISO</div>
                                    <div style={{ color: '#fff', fontSize: '1rem', fontFamily: 'monospace' }}>AUTO (400)</div>
                                </div>
                            </div>

                            {/* Footer Monitor */}
                            <div className="cctv-footer" style={{ padding: '1.5rem' }}>
                                <div style={{ display: 'flex', gap: '2rem' }}>
                                    <div className="cctv-stats" style={{ padding: '1rem 1.5rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
                                        <div>
                                            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', fontWeight: 'bold' }}>TOTAL OCCUPANCY</div>
                                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--clr-success)', fontFamily: 'monospace' }}>
                                                {selectedCamera.terisi} / {selectedCamera.kapasitas}
                                            </div>
                                        </div>
                                        <div style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', paddingLeft: '1.5rem' }}>
                                            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem', fontWeight: 'bold' }}>STATUS</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.2rem' }}>
                                                <Activity size={16} color="var(--clr-success)" />
                                                <span style={{ fontWeight: 'bold', fontSize: '1rem' }}>NORMAL</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        {[Info, Settings, Cpu, Database].map((Icon, i) => (
                                            <div key={i} style={{ width: '48px', height: '48px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.6 }}>
                                                <Icon size={20} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ color: '#fff', fontSize: '1.2rem', fontFamily: 'monospace', fontWeight: 'bold' }}>{formatTime(currentTime)}</div>
                                    <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem', fontFamily: 'monospace' }}>{formatDate(currentTime)}</div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            <style>{`
                .cctv-camera:hover .hover-hint { opacity: 1 !important; }
            `}</style>
        </div>
    );
};

export default AdminMonitoring;
