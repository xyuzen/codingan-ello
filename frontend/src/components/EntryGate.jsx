import React, { useState, useEffect, useRef, useCallback } from 'react';
import { submitEntry, getAreasByType } from '../services/api';
import { QRCodeSVG } from 'qrcode.react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { 
    Car, 
    Bike, 
    Camera, 
    ScanQrCode, 
    LogIn, 
    Printer, 
    Plus, 
    Hourglass, 
    UserCheck,
    AlertCircle,
    CheckCircle2,
    XCircle
} from 'lucide-react';

// ─── Helper: kompres gambar ke JPEG Base64 ────────────────────────────────────
const compressImage = (canvas, quality = 0.75, maxW = 640, maxH = 480) =>
    new Promise(resolve => {
        const off = document.createElement('canvas');
        const r   = Math.min(maxW / canvas.width, maxH / canvas.height, 1);
        off.width  = Math.round(canvas.width  * r);
        off.height = Math.round(canvas.height * r);
        off.getContext('2d').drawImage(canvas, 0, 0, off.width, off.height);
        resolve(off.toDataURL('image/jpeg', quality));
    });

// ─── Config per tipe gate ─────────────────────────────────────────────────────
const GATE_CONFIG = {
    motor: {
        label:    'Motor',
        icon:     <Bike size={48} />,
        color:    '#6366f1',      // indigo
        colorBg:  'rgba(99,102,241,0.12)',
        colorBorder: 'rgba(99,102,241,0.4)',
        desc:     'Gate Khusus Sepeda Motor',
    },
    mobil: {
        label:    'Mobil',
        icon:     <Car size={48} />,
        color:    '#0ea5e9',      // sky blue
        colorBg:  'rgba(14,165,233,0.12)',
        colorBorder: 'rgba(14,165,233,0.4)',
        desc:     'Gate Khusus Mobil & Kendaraan Roda 4',
    },
};

// ══════════════════════════════════════════════════════════════════════════════
const EntryGate = ({ vehicleType: presetType = null }) => {
    // 'select' → 'camera' → 'processing' → 'receipt'
    const [step,      setStep]      = useState(presetType ? 'camera' : 'select');
    const [gateType,  setGateType]  = useState(presetType); // 'motor' | 'mobil'
    const [areas,     setAreas]     = useState([]);
    const [selectedArea, setSelectedArea] = useState(null);

    const [cameraActive,  setCameraActive]  = useState(false);
    const [cameraError,   setCameraError]   = useState('');
    const [capturedPhoto, setCapturedPhoto] = useState(null);
    const [loading,       setLoading]       = useState(false);
    const [message,       setMessage]       = useState({ type: '', text: '' });
    const [receiptData,   setReceiptData]   = useState(null);
    const [slotsInfo,     setSlotsInfo]     = useState(null);

    const videoRef  = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const qrScannerRef = useRef(null);
    const [isScanningMember, setIsScanningMember] = useState(false);

    // cleanup kamera saat unmount
    useEffect(() => () => {
        stopCamera();
        cleanupScanner();
    }, []);

    // Jika vehicleType sudah di-preset dari luar, langsung load area + kamera
    useEffect(() => {
        if (presetType) {
            setGateType(presetType);
            setStep('camera');
            loadAreasForType(presetType);
        }
    }, [presetType]); // eslint-disable-line

    // ── Fungsi Helper: Load Areas berdasarkan tipe ─────────────────────────────
    const loadAreasForType = async (type) => {
        const res = await getAreasByType(type);
        if (res.success && res.data.length > 0) {
            const available = res.data.filter(a => parseInt(a.terisi) < parseInt(a.kapasitas));
            const chosen    = available.length > 0 ? available[0] : res.data[0];
            setAreas(res.data);
            setSelectedArea(chosen);
            setSlotsInfo({
                nama:  chosen.nama_area,
                sisa:  parseInt(chosen.kapasitas) - parseInt(chosen.terisi),
                total: parseInt(chosen.kapasitas),
                penuh: parseInt(chosen.terisi) >= parseInt(chosen.kapasitas)
            });
        } else {
            setSlotsInfo(null);
        }
    };

    const selectGate = async (type) => {
        setGateType(type);
        setStep('camera');
        setMessage({ type: '', text: '' });
        setCapturedPhoto(null);
        setSlotsInfo(null);
        await loadAreasForType(type);
    };

    const startCamera = useCallback(async () => {
        setCameraError('');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
                audio: false
            });
            streamRef.current = stream;
            if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
            setCameraActive(true);
        } catch {
            setCameraError('Tidak dapat mengakses kamera. Pastikan izin kamera diaktifkan.');
        }
    }, []);

    const stopCamera = useCallback(() => {
        if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
        setCameraActive(false);
    }, []);

    const handleAmbilKarcis = useCallback(async () => {
        if (!videoRef.current || !canvasRef.current) return;
        if (!selectedArea) {
            setMessage({ type: 'error', text: 'Tidak ada area parkir tersedia untuk ' + GATE_CONFIG[gateType].label });
            return;
        }

        const video  = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width  = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);
        const foto = await compressImage(canvas);
        setCapturedPhoto(foto);
        stopCamera();
        setStep('processing');
        setLoading(true);
        setMessage({ type: '', text: '' });

        const activeUser = JSON.parse(localStorage.getItem('user'));
        const response = await submitEntry({
            jenis_kendaraan: gateType,
            id_area:         selectedArea.id_area,
            id_user:         activeUser?.id ?? null,
            foto_masuk:      foto
        });

        setLoading(false);

        if (response.success) {
            setReceiptData({ foto_masuk: foto, ...response.data });
            setStep('receipt');
        } else {
            setMessage({ type: 'error', text: response.message });
            setStep('camera');
            setTimeout(() => startCamera(), 100);
        }
    }, [selectedArea, gateType, stopCamera, startCamera]);

    const cleanupScanner = () => {
        if (qrScannerRef.current) {
            qrScannerRef.current.clear().catch(() => {});
            qrScannerRef.current = null;
        }
        setIsScanningMember(false);
    };

    const startQrScanner = () => {
        stopCamera();
        setIsScanningMember(true);
        setMessage({ type: '', text: '' });
        setTimeout(() => {
            const scanner = new Html5QrcodeScanner(
                "entry-qr-reader",
                { fps: 10, qrbox: { width: 240, height: 240 }, rememberLastUsedCamera: true,
                  supportedScanTypes: [Html5QrcodeSupportedFormats.QR_CODE] },
                false
            );
            qrScannerRef.current = scanner;
            scanner.render(
                async (decodedText) => {
                    if (decodedText.startsWith("MEMBER:")) {
                        const platNomor = decodedText.replace("MEMBER:", "");
                        cleanupScanner();
                        await handleMemberEntry(platNomor);
                    } else {
                        setMessage({ type: 'error', text: 'QR Code tidak valid untuk member.' });
                    }
                },
                () => {} // silence scan errors
            );
        }, 100);
    };

    const handleMemberEntry = async (platNomor) => {
        if (!selectedArea) {
            setMessage({ type: 'error', text: 'Tidak ada area parkir tersedia.' });
            return;
        }

        setStep('processing');
        setLoading(true);
        setMessage({ type: '', text: '' });

        const activeUser = JSON.parse(localStorage.getItem('user'));
        const response = await submitEntry({
            jenis_kendaraan: gateType,
            id_area:         selectedArea.id_area,
            id_user:         activeUser?.id ?? null,
            plat_nomor:      platNomor,
            foto_masuk:      "" 
        });

        setLoading(false);

        if (response.success) {
            setReceiptData({ is_member: true, ...response.data });
            setStep('receipt');
        } else {
            setMessage({ type: 'error', text: response.message });
            setStep('camera');
            setTimeout(() => startCamera(), 100);
        }
    };

    const handlePrint = () => {
        const el = document.querySelector('.entry-receipt-content');
        if (!el) return;
        const w = window.open('', '_blank', 'width=420,height=660');
        w.document.open();
        w.document.write(`<!DOCTYPE html><html><head>
            <title>Tiket Parkir GRIYA #${receiptData.id_parkir}</title>
            <style>
                @page { margin: 0; size: 80mm auto; }
                body { font-family: 'Courier New', monospace; margin: 0; padding: 16px 10px; background: #fff; display: flex; justify-content: center; }
                .entry-receipt-content { width: 300px; border: none !important; box-shadow: none !important; }
                svg, img { max-width: 100%; height: auto; border-radius: 4px; }
                * { color: black !important; }
            </style>
        </head><body>${el.outerHTML}
        <script>window.onload = () => { window.print(); setTimeout(() => window.close(), 500); }<\/script>
        </body></html>`);
        w.document.close();
    };

    const handleNextVehicle = () => {
        setStep('select');
        setGateType(null);
        setReceiptData(null);
        setCapturedPhoto(null);
        setSelectedArea(null);
        setMessage({ type: '', text: '' });
        stopCamera();
    };

    const cfg = gateType ? GATE_CONFIG[gateType] : null;

    return (
        <div className="glass-card" style={{ maxWidth: '540px', margin: '0 auto' }}>

            {/* ═══ STEP: SELECT GATE TYPE ════════════════════════════════════*/}
            {step === 'select' && (
                <div>
                    <h2 style={{ textAlign: 'center', marginBottom: '0.5rem', fontSize: '1.4rem', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                        <LogIn size={28} className="color-primary" /> Gate Masuk Kendaraan
                    </h2>
                    <p style={{ textAlign: 'center', color: 'var(--clr-text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
                        Pilih jenis kendaraan yang masuk
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                        {Object.entries(GATE_CONFIG).map(([type, gcfg]) => (
                            <button
                                key={type}
                                onClick={() => selectGate(type)}
                                style={{
                                    border: `2px solid ${gcfg.colorBorder}`,
                                    borderRadius: '16px',
                                    background: gcfg.colorBg,
                                    padding: '2rem 1rem',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    transition: 'all 0.2s ease',
                                    backdropFilter: 'blur(4px)'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 12px 30px ${gcfg.colorBorder}`; }}
                                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                            >
                                <span style={{ color: gcfg.color }}>{gcfg.icon}</span>
                                <span style={{ fontSize: '1.5rem', fontWeight: '900', color: gcfg.color, letterSpacing: '-0.03em' }}>
                                    {gcfg.label}
                                </span>
                                <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)', textAlign: 'center', lineHeight: 1.4 }}>
                                    {gcfg.desc}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* ═══ STEP: CAMERA ══════════════════════════════════════════════*/}
            {step === 'camera' && cfg && (
                <div className="no-print">
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '0.75rem',
                        marginBottom: '1.25rem', padding: '0.75rem 1rem',
                        background: cfg.colorBg, borderRadius: '12px',
                        border: `1px solid ${cfg.colorBorder}`
                    }}>
                        <span style={{ color: cfg.color }}>{React.cloneElement(cfg.icon, { size: 32 })}</span>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: '800', fontSize: '1.1rem', color: cfg.color }}>
                                Gate {cfg.label}
                            </div>
                            {slotsInfo && (
                                <div style={{ fontSize: '0.8rem', color: slotsInfo.penuh ? 'var(--clr-danger)' : 'var(--clr-text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                    {slotsInfo.penuh
                                        ? <><AlertCircle size={14} /> Area "{slotsInfo.nama}" PENUH</>
                                        : <><CheckCircle2 size={14} className="color-success" /> {slotsInfo.nama} · Sisa {slotsInfo.sisa}/{slotsInfo.total} slot</>
                                    }
                                </div>
                            )}
                        </div>
                        <button
                            onClick={handleNextVehicle}
                            style={{ background: 'rgba(0,0,0,0.1)', border: 'none', cursor: 'pointer', color: 'var(--clr-text-muted)', fontSize: '0.75rem', padding: '4px 10px', borderRadius: '20px', fontWeight: '600' }}
                        >
                            ✕ Ganti
                        </button>
                    </div>

                    <div style={{
                        position: 'relative', borderRadius: '14px', overflow: 'hidden',
                        background: '#0f172a', border: `2px solid ${cfg.colorBorder}`,
                        minHeight: '260px', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <video
                            ref={videoRef}
                            autoPlay playsInline muted
                            style={{ width: '100%', display: (!isScanningMember && cameraActive) ? 'block' : 'none', objectFit: 'cover', maxHeight: '340px' }}
                        />

                        {isScanningMember && (
                            <div style={{ width: '100%', background: '#000', position: 'absolute', inset: 0, zIndex: 10 }}>
                                <div id="entry-qr-reader" style={{ width: '100%' }} />
                                <p style={{ textAlign: 'center', color: '#fff', fontSize: '0.85rem', padding: '10px 0 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                    <ScanQrCode size={18} /> Arahkan QR Member ke kamera
                                </p>
                            </div>
                        )}

                        {(!isScanningMember && cameraActive) && (
                            <>
                                <svg viewBox="0 0 200 150" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                                    <polyline points="10,35 10,10 35,10" stroke={cfg.color} strokeWidth="3.5" fill="none" strokeLinecap="round" />
                                    <polyline points="165,10 190,10 190,35" stroke={cfg.color} strokeWidth="3.5" fill="none" strokeLinecap="round" />
                                    <polyline points="10,115 10,140 35,140" stroke={cfg.color} strokeWidth="3.5" fill="none" strokeLinecap="round" />
                                    <polyline points="165,140 190,140 190,115" stroke={cfg.color} strokeWidth="3.5" fill="none" strokeLinecap="round" />
                                </svg>
                                <div style={{
                                    position: 'absolute', bottom: '12px', left: '50%', transform: 'translateX(-50%)',
                                    background: 'rgba(0,0,0,0.7)', color: '#e2e8f0', fontSize: '0.8rem',
                                    padding: '5px 14px', borderRadius: '20px', whiteSpace: 'nowrap', backdropFilter: 'blur(4px)',
                                    display: 'flex', alignItems: 'center', gap: '0.4rem'
                                }}>
                                    <Camera size={14} /> Arahkan ke kendaraan
                                </div>
                            </>
                        )}

                        {(!isScanningMember && !cameraActive) && (
                            <div style={{ textAlign: 'center', color: '#64748b', padding: '2.5rem' }}>
                                {cameraError
                                    ? <><XCircle size={48} className="color-danger" style={{ marginBottom: '1rem' }} /><p style={{ color: 'var(--clr-danger)', fontSize: '0.85rem' }}>{cameraError}</p></>
                                    : <><Camera size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} /><p style={{ fontSize: '0.9rem' }}>Arahkan kursor ke tombol "Ambil Karcis"<br/>untuk menyalakan kamera</p></>
                                }
                            </div>
                        )}
                    </div>
                    <canvas ref={canvasRef} style={{ display: 'none' }} />

                    {message.text && (
                        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                            {message.text}
                        </div>
                    )}

                    {isScanningMember ? (
                        <button onClick={() => { cleanupScanner(); }} className="btn btn-danger" style={{ width: '100%', marginTop: '1rem', padding: '1.1rem', fontSize: '1.1rem', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                            <XCircle size={24} /> Batal Scan QR
                        </button>
                    ) : (
                        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                            <button
                                onMouseEnter={startCamera}
                                onMouseLeave={stopCamera}
                                onClick={(e) => {
                                    if (!cameraActive || slotsInfo?.penuh) return;
                                    handleAmbilKarcis();
                                }}
                                style={{
                                    flex: 2,
                                    padding: '1.1rem',
                                    background: (cameraActive && !slotsInfo?.penuh)
                                        ? `linear-gradient(135deg, ${cfg.color}, ${cfg.color}cc)`
                                        : '#475569',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '14px',
                                    fontSize: '1.15rem',
                                    fontWeight: '800',
                                    cursor: (cameraActive && !slotsInfo?.penuh) ? 'pointer' : 'default',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.6rem',
                                    boxShadow: (cameraActive && !slotsInfo?.penuh) ? `0 8px 24px ${cfg.colorBorder}` : 'none',
                                    transition: 'all 0.2s ease',
                                    letterSpacing: '0.02em'
                                }}
                            >
                                <Camera size={24} /> Ambil Karcis
                            </button>
                            <button
                                onClick={startQrScanner}
                                style={{
                                    flex: 1, padding: '1.1rem', background: '#334155', color: '#fff', border: 'none', borderRadius: '14px', fontSize: '1rem', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                                }}
                            >
                                <UserCheck size={20} /> QR Member
                            </button>
                        </div>
                    )}

                    {slotsInfo?.penuh && (
                        <p style={{ textAlign: 'center', color: 'var(--clr-danger)', fontSize: '0.85rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}>
                            <AlertCircle size={14} /> Area penuh, pilih area lain dari Admin
                        </p>
                    )}

                    {areas.length > 1 && (
                        <div style={{ marginTop: '0.75rem' }}>
                            <label style={{ fontSize: '0.8rem', color: 'var(--clr-text-muted)', display: 'block', marginBottom: '0.3rem' }}>
                                Area parkir:
                            </label>
                            <select
                                className="form-select"
                                value={selectedArea?.id_area || ''}
                                onChange={e => {
                                    const found = areas.find(a => a.id_area == e.target.value);
                                    setSelectedArea(found);
                                    if (found) setSlotsInfo({ nama: found.nama_area, sisa: parseInt(found.kapasitas) - parseInt(found.terisi), total: parseInt(found.kapasitas), penuh: parseInt(found.terisi) >= parseInt(found.kapasitas) });
                                }}
                                style={{ fontSize: '0.85rem', padding: '0.5rem' }}
                            >
                                {areas.map(a => {
                                    const penuh = parseInt(a.terisi) >= parseInt(a.kapasitas);
                                    return (
                                        <option key={a.id_area} value={a.id_area} disabled={penuh}>
                                            {a.nama_area} — {parseInt(a.kapasitas) - parseInt(a.terisi)}/{a.kapasitas} slot {penuh ? '(PENUH)' : ''}
                                        </option>
                                    );
                                })}
                            </select>
                        </div>
                    )}
                </div>
            )}

            {/* ═══ STEP: PROCESSING ══════════════════════════════════════════*/}
            {step === 'processing' && (
                <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                    {capturedPhoto && (
                        <img src={capturedPhoto} alt="Foto" style={{ width: '180px', borderRadius: '10px', marginBottom: '1.5rem', border: `2px solid ${cfg?.colorBorder}` }} />
                    )}
                    <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
                        <Hourglass size={48} className="color-primary animate-pulse" />
                    </div>
                    <p style={{ color: 'var(--clr-text-muted)', fontWeight: '600' }}>Menerbitkan tiket parkir...</p>
                </div>
            )}

            {/* ═══ STEP: RECEIPT ═════════════════════════════════════════════*/}
            {step === 'receipt' && receiptData && (() => {
                const rcfg = GATE_CONFIG[receiptData.jenis_kendaraan] || GATE_CONFIG.motor;
                return (
                    <div>
                        <div className="entry-receipt-content" style={{
                            width: '300px', margin: '0 auto', padding: '20px',
                            background: '#fff', fontFamily: 'monospace', color: '#1e293b',
                            border: '1px solid #e2e8f0', borderRadius: '14px',
                            boxShadow: '0 10px 25px rgba(0,0,0,0.12)'
                        }}>
                            <div style={{ textAlign: 'center', borderBottom: '2px dashed #cbd5e1', paddingBottom: '12px', marginBottom: '12px' }}>
                                <h2 style={{ margin: 0, fontFamily: 'Outfit,sans-serif', fontSize: '1.5rem', color: '#0f172a' }}>GRIYA</h2>
                                <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>Smart Parking System</p>
                                <div style={{
                                    display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
                                    marginTop: '8px', padding: '4px 14px', borderRadius: '20px',
                                    background: rcfg.colorBg, border: `1px solid ${rcfg.colorBorder}`,
                                    color: rcfg.color, fontWeight: '800', fontSize: '13px'
                                }}>
                                    {React.cloneElement(rcfg.icon, { size: 14 })} TIKET {rcfg.label.toUpperCase()}
                                </div>
                            </div>

                            <div style={{ fontSize: '13px', lineHeight: '1.9', padding: '8px 0', borderTop: '1px dashed #e2e8f0', borderBottom: '1px dashed #e2e8f0', marginBottom: '12px' }}>
                                {[
                                    ['No. Tiket',   `#${receiptData.id_parkir}`],
                                    ['Jenis',       `${rcfg.label}`],
                                    ['Area',        receiptData.nama_area],
                                    ['Waktu Masuk', receiptData.waktu_masuk],
                                ].map(([l, v]) => (
                                    <div key={l} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                                        <span style={{ color: '#64748b' }}>{l}:</span>
                                        <strong style={{ textAlign: 'right' }}>{v}</strong>
                                    </div>
                                ))}
                            </div>

                            <div style={{ textAlign: 'center', padding: '12px 0', borderTop: '2px dashed #cbd5e1', borderBottom: '2px dashed #cbd5e1', marginBottom: '12px' }}>
                                <QRCodeSVG
                                    value={String(receiptData.id_parkir)}
                                    size={130}
                                    level="H"
                                    bgColor="#ffffff"
                                    fgColor="#000000"
                                    style={{ margin: '0 auto', display: 'block' }}
                                />
                                <p style={{ fontSize: '10px', color: '#94a3b8', margin: '6px 0 0' }}>
                                    Scan QR ini saat keluar · #{receiptData.id_parkir}
                                </p>
                            </div>

                            <p style={{ textAlign: 'center', fontSize: '10px', color: '#94a3b8', margin: 0, lineHeight: 1.5 }}>
                                Simpan tiket ini. Jangan tinggalkan barang berharga.
                            </p>
                        </div>

                        <div className="no-print" style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                            <button
                                onClick={handlePrint}
                                className="btn btn-primary"
                                style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.85rem' }}
                            >
                                <Printer size={18} /> Cetak Tiket
                            </button>
                            <button
                                onClick={handleNextVehicle}
                                style={{
                                    flex: 1, padding: '0.85rem',
                                    background: `linear-gradient(135deg, ${rcfg.color}, ${rcfg.color}cc)`,
                                    color: 'white', border: 'none', borderRadius: '10px',
                                    fontWeight: '700', cursor: 'pointer', fontSize: '0.95rem',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
                                }}
                            >
                                <Plus size={18} /> Kendaraan Berikutnya
                            </button>
                        </div>
                    </div>
                );
            })()}

            <style>{`
                @media print {
                    .no-print { display: none !important; }
                    .entry-receipt-content {
                        position: fixed; left: 50%; top: 0;
                        transform: translateX(-50%);
                        width: 300px; border: none !important;
                        box-shadow: none !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default EntryGate;
