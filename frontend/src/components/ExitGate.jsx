import React, { useState, useEffect, useRef, useCallback } from 'react';
import { submitExit, getAreas, getActiveVehicles, getParkingPhoto } from '../services/api';
import Receipt from './Receipt';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { QRCodeSVG } from 'qrcode.react';
import { 
    Car, 
    Bike, 
    ScanQrCode, 
    CheckCircle2, 
    ShieldCheck, 
    CreditCard, 
    Banknote, 
    Smartphone, 
    Printer, 
    Plus, 
    Search,
    AlertCircle,
    Camera,
    Info,
    ArrowLeft,
    Wallet,
    Award,
    X
} from 'lucide-react';

// ─── Helper: kompres gambar ────────────────────────────────────────────────────
const compressImage = (canvas, quality = 0.75, maxW = 640, maxH = 480) => {
    return new Promise((resolve) => {
        const offscreen = document.createElement('canvas');
        const ratio = Math.min(maxW / canvas.width, maxH / canvas.height, 1);
        offscreen.width  = Math.round(canvas.width  * ratio);
        offscreen.height = Math.round(canvas.height * ratio);
        const ctx = offscreen.getContext('2d');
        ctx.drawImage(canvas, 0, 0, offscreen.width, offscreen.height);
        resolve(offscreen.toDataURL('image/jpeg', quality));
    });
};

const ExitGate = () => {
    // ── Step: 'scan' | 'verify' | 'payment' | 'capture' | 'receipt'
    const [step, setStep] = useState('scan');
    const [ticketData, setTicketData] = useState(null);
    const [searchPlat, setSearchPlat] = useState('');
    const [receiptData, setReceiptData] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const scannerRef = useRef(null);
    const [paymentMethod, setPaymentMethod] = useState('CASH');
    
    const [activeVehicles, setActiveVehicles] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoadingVehicles, setIsLoadingVehicles] = useState(false);
    const [areas, setAreas] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Lost Ticket State
    const [isLostTicket, setIsLostTicket] = useState(false);
    const [penaltyAmount, setPenaltyAmount] = useState(50000);
    const [cashReceived, setCashReceived] = useState(0);

    useEffect(() => {
        fetchAreas();
        fetchActiveVehiclesList();
        return () => {
            cleanupScanner();
        };
    }, []);

    const fetchAreas = async () => {
        const res = await getAreas();
        if (res.success && res.data.length > 0) setAreas(res.data);
    };

    const fetchActiveVehiclesList = async () => {
        setIsLoadingVehicles(true);
        const res = await getActiveVehicles();
        if (res.success) setActiveVehicles(res.data);
        setIsLoadingVehicles(false);
    };

    const cleanupScanner = () => {
        if (scannerRef.current) {
            scannerRef.current.clear().catch(() => {});
            scannerRef.current = null;
        }
        setIsScanning(false);
    };

    const startQrScanner = () => {
        setIsScanning(true);
        setMessage({ type: '', text: '' });
        setTimeout(() => {
            const scanner = new Html5QrcodeScanner(
                "exit-qr-reader",
                { fps: 10, qrbox: { width: 240, height: 240 }, rememberLastUsedCamera: true,
                  supportedScanTypes: [Html5QrcodeSupportedFormats.QR_CODE] },
                false
            );
            scannerRef.current = scanner;
            scanner.render(
                async (decodedText) => {
                    cleanupScanner();
                    if (decodedText.startsWith("MEMBER:")) {
                        const platNomor = decodedText.replace("MEMBER:", "").trim();
                        setSearchPlat(platNomor);
                        await loadTicketByPlat(platNomor);
                        return;
                    }
                    const rawId = parseInt(decodedText.trim());
                    if (!isNaN(rawId) && rawId > 0) {
                        await loadTicketById(rawId);
                    } else {
                        setSearchPlat(decodedText.trim());
                        loadTicketByPlat(decodedText.trim());
                    }
                },
                () => {}
            );
        }, 100);
    };

    const loadTicketById = async (id_parkir) => {
        setMessage({ type: '', text: '' });
        const res = await getParkingPhoto(id_parkir);
        if (res.success) {
            setTicketData(res);
            setSearchPlat(res.plat_nomor);
            setStep('verify');
            setPaymentMethod('CASH');
            setMessage({ type: 'success', text: `Tiket #${id_parkir} ditemukan (${res.plat_nomor})` });
        } else {
            setMessage({ type: 'error', text: res.message });
        }
    };

    const loadTicketByPlat = async (plat) => {
        const found = activeVehicles.find(v => v.plat_nomor.replace(/\s/g,'') === plat.replace(/\s/g,''));
        if (found) {
            const res = await getParkingPhoto(found.id_parkir);
            if (res.success) {
                setTicketData(res);
                setStep('verify');
                setPaymentMethod('CASH');
                setMessage({ type: 'success', text: `Kendaraan ${plat} ditemukan` });
                return;
            }
        }
        setMessage({ type: 'error', text: `Kendaraan ${plat} tidak ditemukan dalam area parkir.` });
    };

    const handleManualSearch = async () => {
        if (!searchPlat.trim()) return;
        await loadTicketByPlat(searchPlat.trim().toUpperCase().replace(/\s/g,''));
    };

    const handleVehicleSelectFromList = async (vehicle) => {
        const res = await getParkingPhoto(vehicle.id_parkir);
        if (res.success) {
            setTicketData(res);
            setSearchPlat(vehicle.plat_nomor);
            setStep('verify');
            setPaymentMethod('CASH');
            setMessage({ type: 'success', text: `Kendaraan ${vehicle.plat_nomor} dipilih` });
        } else {
            setMessage({ type: 'error', text: res.message });
        }
    };

    const handleSubmitExit = async () => {
        setLoading(true);
        setMessage({ type: '', text: '' });
        const activeUser = JSON.parse(localStorage.getItem('user'));
        const id_user = activeUser ? activeUser.id : null;
        const payload = { 
            id_user, 
            metode_pembayaran: paymentMethod,
            nominal_denda: isLostTicket ? penaltyAmount : 0
        };
        if (ticketData?.id_parkir) {
            payload.id_parkir = ticketData.id_parkir;
        } else {
            payload.plat_nomor = searchPlat.toUpperCase().replace(/\s/g, '');
        }
        const response = await submitExit(payload);
        setLoading(false);
        if (response.success) {
            // Tambahkan data pembayaran lokal ke data struk
            const finalReceiptData = {
                ...response.data,
                cashReceived: paymentMethod === 'CASH' ? cashReceived : 0,
                change: paymentMethod === 'CASH' ? Math.max(0, cashReceived - response.data.biaya_total) : 0
            };
            setReceiptData(finalReceiptData);
            setStep('receipt');
            setMessage({ type: 'success', text: response.message });
            fetchActiveVehiclesList();
            fetchAreas();
        } else {
            setMessage({ type: 'error', text: response.message });
        }
    };

    const handlePrint = () => {
        const receiptContent = document.querySelector('.exit-receipt-content');
        if (!receiptContent) return;
        const printWindow = window.open('', '_blank', 'width=420,height=700');
        printWindow.document.open();
        printWindow.document.write(`<!DOCTYPE html><html><head>
            <title>Struk Keluar GRIYA</title>
            <style>
                @page { margin:0; size:80mm auto; }
                body { font-family:'Courier New',monospace; margin:0; padding:16px 10px; background:#fff; color:#000; display:flex; justify-content:center; }
                .exit-receipt-content { width:300px; border:none!important; box-shadow:none!important; }
                svg,img { max-width:100%; height:auto; border-radius:4px; }
                * { color:black!important; }
            </style>
        </head><body>${receiptContent.outerHTML}<script>window.onload=()=>{window.print();setTimeout(()=>window.close(),500);}<\/script></body></html>`);
        printWindow.document.close();
    };

    const handleReset = () => {
        setStep('scan');
        setTicketData(null);
        setSearchPlat('');
        setReceiptData(null);
        setMessage({ type: '', text: '' });
        setIsLostTicket(false);
        setPenaltyAmount(50000);
        setCashReceived(0);
        cleanupScanner();
        fetchActiveVehiclesList();
    };

    const formatRupiah = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n);
    const filteredVehicles = activeVehicles.filter(v => v.plat_nomor.toLowerCase().includes(searchQuery.toLowerCase().replace(/\s/g, '')));

    return (
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 420px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div className="glass-card">
                    <div className="no-print" style={{ marginBottom: '1.25rem' }}>
                        <h2 className="card-title" style={{ margin: '0 0 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Car className="color-primary" size={28} /> Gate Keluar Kendaraan
                        </h2>
                        <div style={{ display: 'flex', gap: '0', borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--clr-border)', fontSize: '0.78rem' }}>
                            {[
                                { key: 'scan',    label: '① SCAN' },
                                { key: 'verify',  label: '② VERIF' },
                                { key: 'payment', label: '③ BAYAR' },
                                { key: 'receipt', label: '④ SELESAI' },
                            ].map(s => (
                                <div key={s.key} style={{
                                    flex: 1, padding: '0.6rem 0.25rem', textAlign: 'center', fontWeight: '800',
                                    background: step === s.key ? 'var(--clr-primary)' : 'var(--clr-input-bg)',
                                    color: step === s.key ? 'white' : 'var(--clr-text-muted)',
                                    transition: 'all 0.3s'
                                }}>{s.label}</div>
                            ))}
                        </div>
                    </div>

                    {step === 'scan' && (
                        <div className="no-print">
                            {isScanning ? (
                                <div style={{ marginBottom: '1.25rem', borderRadius: '12px', overflow: 'hidden', background: '#000', border: '1px solid var(--clr-border)' }}>
                                    <div id="exit-qr-reader" style={{ width: '100%' }} />
                                    <p style={{ textAlign: 'center', color: '#fff', fontSize: '0.85rem', padding: '10px 0 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                        <ScanQrCode size={16} /> Arahkan QR dari karcis ke kamera
                                    </p>
                                </div>
                            ) : (
                                <button
                                    onClick={startQrScanner}
                                    className="btn btn-primary"
                                    style={{ width: '100%', marginBottom: '1.25rem', padding: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', fontSize: '1.05rem', fontWeight: '800' }}
                                >
                                    <ScanQrCode size={22} /> SCAN QR TIKET
                                </button>
                            )}
                            {isScanning && (
                                <button onClick={cleanupScanner} className="btn btn-danger" style={{ width: '100%', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                    <X size={18} /> Tutup Kamera
                                </button>
                            )}

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1rem' }}>
                                <button onClick={() => { setIsScanning(false); setIsLostTicket(false); }} className={`btn ${!isLostTicket ? 'btn-primary' : ''}`} style={{ background: !isLostTicket ? 'var(--clr-primary)' : 'var(--clr-input-bg)', color: !isLostTicket ? '#fff' : 'var(--clr-text-main)', border: '1px solid var(--clr-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem' }}>
                                    <Search size={16} /> Cari Manual
                                </button>
                                <button onClick={() => { setIsScanning(false); setIsLostTicket(true); }} className={`btn ${isLostTicket ? 'btn-danger' : ''}`} style={{ background: isLostTicket ? '#e61c24' : 'var(--clr-input-bg)', color: isLostTicket ? '#fff' : 'var(--clr-text-main)', border: '1px solid var(--clr-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.75rem' }}>
                                    <AlertCircle size={16} /> Karcis Hilang
                                </button>
                            </div>

                            {isLostTicket ? (
                                <div className="animation-fade-in" style={{ padding: '1rem', background: 'rgba(230,28,36,0.05)', border: '1px solid #e61c24', borderRadius: '12px', marginBottom: '1rem' }}>
                                    <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#e61c24', marginBottom: '0.5rem', display: 'block' }}>Proses Karcis Hilang</label>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                                        <input
                                            type="text"
                                            className="form-input"
                                            placeholder="Plat Nomor Kendaraan..."
                                            value={searchPlat}
                                            onChange={e => setSearchPlat(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && handleManualSearch()}
                                            style={{ flex: 1, borderColor: '#e61c24' }}
                                        />
                                    </div>
                                    <label style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--clr-text-muted)', marginBottom: '0.5rem', display: 'block' }}>Nominal Denda (Rp)</label>
                                    <div style={{ position: 'relative' }}>
                                        <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontWeight: '800', color: 'var(--clr-text-muted)' }}>Rp</span>
                                        <input 
                                            type="number" 
                                            className="form-input" 
                                            style={{ paddingLeft: '3rem', width: '100%' }}
                                            value={penaltyAmount}
                                            onChange={(e) => setPenaltyAmount(e.target.value)}
                                            placeholder="Contoh: 50000"
                                        />
                                    </div>
                                    <button onClick={handleManualSearch} className="btn btn-danger" style={{ width: '100%', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontWeight: 'bold' }}>
                                        <Search size={16} /> Cari & Lanjut Verifikasi
                                    </button>
                                </div>
                            ) : (
                                <div className="animation-fade-in" style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Input plat manual..."
                                        value={searchPlat}
                                        onChange={e => setSearchPlat(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleManualSearch()}
                                        style={{ flex: 1 }}
                                    />
                                    <button onClick={handleManualSearch} className="btn btn-success" style={{ whiteSpace: 'nowrap', padding: '0 1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                        <Search size={16} /> Cari
                                    </button>
                                </div>
                            )}
                            {message.text && (
                                <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                                    {message.text}
                                </div>
                            )}
                        </div>
                    )}

                    {step === 'verify' && ticketData && (
                        <div className="no-print">
                            <div style={{ padding: '1rem', background: 'var(--clr-input-bg)', borderRadius: '10px', marginBottom: '1.25rem', border: '1px solid var(--clr-border)', position: 'relative', overflow: 'hidden' }}>
                                <div style={{ position: 'absolute', right: '-10px', top: '-10px', opacity: 0.1 }}><Info size={80} /></div>
                                <p style={{ margin: '0 0 0.25rem', fontSize: '0.8rem', color: 'var(--clr-text-muted)', fontWeight: '700' }}>TIKET #{ticketData.id_parkir}</p>
                                <h3 style={{ margin: '0 0 0.25rem', color: 'var(--clr-text-main)', fontSize: '1.5rem', letterSpacing: '2px', fontWeight: '900' }}>{ticketData.plat_nomor}</h3>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--clr-text-muted)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <Info size={14} /> {ticketData.jenis_kendaraan?.toUpperCase()} · {ticketData.waktu_masuk?.substring(11,16)}
                                </p>
                            </div>

                            <div style={{ background: 'rgba(230,28,36,0.05)', border: '1px solid rgba(230,28,36,0.2)', borderRadius: '12px', padding: '1rem', marginBottom: '1.25rem' }}>
                                <p style={{ margin: '0 0 0.75rem', fontWeight: '800', color: 'var(--clr-primary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <ShieldCheck size={18} /> VERIFIKASI KEAMANAN
                                </p>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <p style={{ margin: '0 0 0.4rem', fontSize: '0.7rem', fontWeight: '800', color: 'var(--clr-text-muted)' }}>FOTO MASUK</p>
                                        {ticketData.foto_masuk ? (
                                            <img src={ticketData.foto_masuk} alt="Masuk" style={{ width: '100%', borderRadius: '8px', border: '2px solid var(--clr-border)', objectFit: 'cover', aspectRatio: '4/3' }} />
                                        ) : (
                                            <div style={{ background: 'var(--clr-input-bg)', borderRadius: '8px', aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--clr-text-muted)', border: '2px dashed var(--clr-border)' }}><Camera size={24} /></div>
                                        )}
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <p style={{ margin: '0 0 0.4rem', fontSize: '0.7rem', fontWeight: '800', color: 'var(--clr-primary)' }}>LIVE CAMERA</p>
                                        <ExitLiveCamera />
                                    </div>
                                </div>
                            </div>
                            {message.text && (
                                <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: '1rem' }}>
                                    {message.text}
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button onClick={handleReset} className="btn" style={{ flex: 1, background: 'var(--clr-input-bg)', color: 'var(--clr-text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                                    <ArrowLeft size={16} /> Batal
                                </button>
                                <button onClick={() => setStep('payment')} className="btn btn-primary" style={{ flex: 2, fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                    <CheckCircle2 size={18} /> Data Cocok — Bayar
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 'payment' && ticketData && (
                        <div className="animation-fade-in">
                            <h3 style={{ margin: '0 0 1.25rem', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '1.25rem', fontWeight: '800' }}>
                                <Wallet className="color-primary" size={24} /> Metode Pembayaran
                            </h3>
                            {(() => {
                                const totalBill = (ticketData.is_member ? 0 : (ticketData.durasi_jam * ticketData.tarif_per_jam)) + (isLostTicket ? Number(penaltyAmount) : 0);
                                return (
                                    <>
                                        <div style={{ background: 'rgba(230,28,36,0.08)', border: '1px solid var(--clr-primary)', borderRadius: '16px', padding: '1.25rem', marginBottom: '1rem', textAlign: 'center' }}>
                                            <p style={{ margin: '0 0 0.25rem', fontSize: '0.85rem', color: 'var(--clr-text-muted)', fontWeight: '700' }}>TOTAL TAGIHAN</p>
                                            <p style={{ margin: 0, fontSize: '2.5rem', fontWeight: '900', color: 'var(--clr-primary)' }}>
                                                {formatRupiah(totalBill)}
                                            </p>
                                        </div>

                                        {/* Lost Ticket Control */}
                                        <div className="glass-card" style={{ marginBottom: '1rem', padding: '0.75rem 1rem', border: isLostTicket ? '2px solid var(--clr-primary)' : '1px solid var(--clr-border)', background: isLostTicket ? 'rgba(230,28,36,0.02)' : 'transparent' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: isLostTicket ? '0.75rem' : 0 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                    <AlertCircle size={20} className={isLostTicket ? 'color-primary' : 'color-text-muted'} />
                                                    <div>
                                                        <p style={{ margin: 0, fontWeight: '800', fontSize: '0.9rem' }}>Karcis Hilang?</p>
                                                        {!isLostTicket && <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--clr-text-muted)' }}>Berlaku denda khusus</p>}
                                                    </div>
                                                </div>
                                                <div 
                                                    onClick={() => { setIsLostTicket(!isLostTicket); setCashReceived(0); }}
                                                    style={{ 
                                                        width: '50px', height: '26px', background: isLostTicket ? 'var(--clr-primary)' : 'var(--clr-input-bg)', 
                                                        borderRadius: '13px', position: 'relative', cursor: 'pointer', border: '1px solid var(--clr-border)', transition: '0.3s'
                                                    }}
                                                >
                                                    <div style={{ 
                                                        width: '20px', height: '20px', background: '#fff', borderRadius: '50%', position: 'absolute', top: '2px',
                                                        left: isLostTicket ? '26px' : '2px', transition: '0.3s', boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                                                    }}></div>
                                                </div>
                                            </div>
                                            
                                            {isLostTicket && (
                                                <div className="animation-fade-in" style={{ borderTop: '1px solid var(--clr-border)', paddingTop: '1rem' }}>
                                                    <label style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--clr-text-muted)', display: 'block', marginBottom: '0.5rem' }}>Denda Hilang (Rp):</label>
                                                    <div style={{ position: 'relative' }}>
                                                        <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontWeight: '800', color: 'var(--clr-text-muted)' }}>Rp</span>
                                                        <input 
                                                            type="number" 
                                                            className="form-input" 
                                                            style={{ paddingLeft: '3rem' }}
                                                            value={penaltyAmount}
                                                            onChange={(e) => { setPenaltyAmount(e.target.value); setCashReceived(0); }}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
                                            {[
                                                { id: 'CASH', icon: <Banknote size={24} />, label: 'Tunai' },
                                                { id: 'QRIS', icon: <Smartphone size={24} />, label: 'QRIS' },
                                                { id: 'DEBIT', icon: <CreditCard size={24} />, label: 'Kartu' }
                                            ].map(m => (
                                                <button
                                                    key={m.id}
                                                    onClick={() => { setPaymentMethod(m.id); setCashReceived(0); }}
                                                    style={{
                                                        background: paymentMethod === m.id ? 'var(--clr-primary)' : 'var(--clr-input-bg)',
                                                        border: `2px solid ${paymentMethod === m.id ? 'var(--clr-primary)' : 'var(--clr-border)'}`,
                                                        borderRadius: '12px', padding: '1rem 0.5rem', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
                                                        color: paymentMethod === m.id ? 'white' : 'var(--clr-text-muted)'
                                                    }}
                                                >
                                                    {m.icon}
                                                    <div style={{ fontSize: '0.8rem', fontWeight: '800' }}>{m.label}</div>
                                                </button>
                                            ))}
                                        </div>

                                        {/* Payment Method Details */}
                                        <div className="animation-fade-in" style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--clr-input-bg)', borderRadius: '16px', border: '1px solid var(--clr-border)' }}>
                                            {paymentMethod === 'CASH' && (
                                                <div className="animation-fade-in">
                                                    <label style={{ fontSize: '0.85rem', fontWeight: '800', display: 'block', marginBottom: '0.75rem' }}>Diterima (Tunai):</label>
                                                    <div style={{ position: 'relative', marginBottom: '1rem' }}>
                                                        <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', fontWeight: '900', color: 'var(--clr-text-muted)' }}>Rp</span>
                                                        <input 
                                                            type="number" 
                                                            className="form-input" 
                                                            autoFocus
                                                            style={{ paddingLeft: '3.5rem', fontSize: '1.2rem', fontWeight: '900', color: 'var(--clr-primary)' }}
                                                            value={cashReceived || ''}
                                                            onChange={(e) => setCashReceived(Number(e.target.value))}
                                                            placeholder="0"
                                                        />
                                                    </div>
                                                    {cashReceived > 0 && (
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: cashReceived >= totalBill ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', borderRadius: '10px' }}>
                                                            <span style={{ fontSize: '0.9rem', fontWeight: '700' }}>Kembalian:</span>
                                                            <span style={{ fontSize: '1.2rem', fontWeight: '900', color: cashReceived >= totalBill ? '#22c55e' : '#ef4444' }}>
                                                                {formatRupiah(Math.max(0, cashReceived - totalBill))}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            {paymentMethod === 'QRIS' && (
                                                <div className="animation-fade-in" style={{ textAlign: 'center' }}>
                                                    <p style={{ margin: '0 0 1rem', fontSize: '0.85rem', fontWeight: '800' }}>Scan QRIS untuk membayar</p>
                                                    <div style={{ background: '#fff', padding: '1rem', borderRadius: '12px', display: 'inline-block', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                                                        <QRCodeSVG value={`GRIYA-PARK-${ticketData.id_parkir}-${totalBill}`} size={160} />
                                                    </div>
                                                </div>
                                            )}
                                            {paymentMethod === 'DEBIT' && (
                                                <div className="animation-fade-in" style={{ textAlign: 'center', padding: '1rem 0' }}>
                                                    <CreditCard size={48} className="color-primary" style={{ marginBottom: '1rem', opacity: 0.5 }} />
                                                    <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: '800' }}>Silakan gesek/tempel kartu pada mesin EDC</p>
                                                </div>
                                            )}
                                        </div>

                                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                                            <button onClick={() => setStep('verify')} className="btn" style={{ flex: 1, background: 'var(--clr-input-bg)', color: 'var(--clr-text-main)' }}>← Back</button>
                                            <button 
                                                onClick={handleSubmitExit} 
                                                disabled={loading || (paymentMethod === 'CASH' && cashReceived < totalBill)} 
                                                className="btn btn-primary" 
                                                style={{ flex: 2, fontWeight: '900', fontSize: '1.1rem' }}
                                            >
                                                {loading ? 'Memproses...' : 'Selesai & Struk'}
                                            </button>
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                    )}

                    {step === 'receipt' && receiptData && (
                        <div>
                            <div className="exit-receipt-content" style={{
                                width: '300px', margin: '0 auto', padding: '20px', background: '#fff', fontFamily: 'monospace', color: '#1e293b', border: '1px solid #e2e8f0', borderRadius: '12px'
                            }}>
                                <div style={{ textAlign: 'center', borderBottom: '2px dashed #cbd5e1', paddingBottom: '12px', marginBottom: '12px' }}>
                                    <h2 style={{ margin: 0, fontFamily: 'Outfit,sans-serif', fontSize: '1.4rem', color: '#0f172a' }}>GRIYA</h2>
                                    <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>Smart Parking · STRUK KELUAR</p>
                                </div>
                                <div style={{ fontSize: '13px', lineHeight: '1.9', padding: '8px 0', borderTop: '1px dashed #e2e8f0', borderBottom: '1px dashed #e2e8f0', marginBottom: '10px' }}>
                                    {[
                                        ['No. Tiket',   `#${receiptData.id_parkir}`],
                                        ['Plat Nomor',  receiptData.plat_nomor],
                                        ['Jenis',       receiptData.jenis_kendaraan?.toUpperCase() || 'UMUM'],
                                        ['Metode',      receiptData.metode_pembayaran || 'TUNAI'],
                                        ['Masuk',       receiptData.waktu_masuk],
                                        ['Keluar',      receiptData.waktu_keluar],
                                        ['Durasi',      `${receiptData.durasi_jam} Jam`],
                                    ]
                                    .concat((receiptData.nominal_denda && receiptData.nominal_denda > 0) ? [['Denda Hilang', formatRupiah(receiptData.nominal_denda)]] : [])
                                    .concat((receiptData.metode_pembayaran === 'CASH' && receiptData.cashReceived > 0) ? [
                                        ['Bayar', formatRupiah(receiptData.cashReceived)],
                                        ['Kembali', formatRupiah(receiptData.change)]
                                    ] : [])
                                    .map(([l, v]) => (
                                        <div key={l} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
                                            <span style={{ color: '#64748b' }}>{l}:</span>
                                            <strong style={{ textAlign: 'right' }}>{v}</strong>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ textAlign: 'center', padding: '12px 0', background: receiptData.is_member ? '#f0fdf4' : '#f5f3ff', borderRadius: '8px', marginBottom: '12px' }}>
                                    <p style={{ margin: '0 0 3px', fontSize: '11px', color: '#64748b' }}>TOTAL PEMBAYARAN</p>
                                    <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: '800', color: receiptData.is_member ? '#16a34a' : '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
                                        {receiptData.is_member && <Award size={20} />} {receiptData.is_member ? 'GRATIS (Member)' : formatRupiah(receiptData.biaya_total)}
                                    </p>
                                </div>
                                <div style={{ textAlign: 'center', padding: '10px 0', borderTop: '2px dashed #cbd5e1', borderBottom: '2px dashed #cbd5e1', marginBottom: '10px' }}>
                                    <QRCodeSVG value={String(receiptData.id_parkir)} size={100} style={{ margin: '0 auto', display: 'block' }} />
                                    <p style={{ fontSize: '10px', color: '#94a3b8', margin: '5px 0 0' }}>Ref: #{receiptData.id_parkir}</p>
                                </div>
                                <p style={{ textAlign: 'center', fontSize: '10px', color: '#94a3b8', margin: 0 }}>Terima kasih atas kunjungannya!</p>
                            </div>
                            <div className="no-print" style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
                                <button onClick={handlePrint} className="btn btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                    <Printer size={18} /> Cetak Struk
                                </button>
                                <button onClick={handleReset} className="btn btn-success" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                    <Plus size={18} /> Berikutnya
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="glass-card no-print" style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', maxHeight: '600px' }}>
                <h3 style={{ margin: '0 0 1rem', color: 'var(--clr-text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Search size={20} /> Kendaraan di Dalam
                </h3>
                <input
                    type="text"
                    className="form-input"
                    placeholder="Filter plat nomor..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    style={{ marginBottom: '1rem' }}
                />
                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {isLoadingVehicles ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--clr-text-muted)' }}>Loading...</div>
                    ) : filteredVehicles.length > 0 ? (
                        filteredVehicles.map(v => (
                            <div
                                key={v.id_parkir}
                                onClick={() => handleVehicleSelectFromList(v)}
                                style={{
                                    padding: '0.8rem 1rem', background: 'var(--clr-input-bg)', border: '1px solid var(--clr-border)', borderRadius: '12px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: '0.2s'
                                }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--clr-primary)'; e.currentTarget.style.transform = 'translateX(4px)'; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--clr-border)'; e.currentTarget.style.transform = 'translateX(0)'; }}
                            >
                                <div>
                                    <h3 style={{ margin: '0 0 0.1rem', color: 'var(--clr-text-main)', fontSize: '1rem', fontWeight: '800' }}>{v.plat_nomor}</h3>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Award size={12} /> {v.nama_area}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ padding: '0.1rem 0.5rem', background: 'rgba(230,28,36,0.1)', color: 'var(--clr-primary)', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '800' }}>{v.jenis_kendaraan?.toUpperCase()}</span>
                                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.7rem', color: 'var(--clr-text-muted)' }}>{v.waktu_masuk?.substring(11, 16)}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--clr-text-muted)', fontSize: '0.85rem' }}>Kosong</div>
                    )}
                </div>
            </div>

            <style>{`
                @media print {
                    .no-print { display: none !important; }
                    .exit-receipt-content { position: fixed; left: 50%; top: 0; transform: translateX(-50%); width: 300px; border: none !important; box-shadow: none !important; }
                }
            `}</style>
        </div>
    );
};

const ExitLiveCamera = () => {
    const videoRef = useRef(null);
    const [err, setErr] = useState('');
    const streamRef = useRef(null);
    useEffect(() => {
        (async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
                streamRef.current = stream;
                if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
            } catch { setErr('!'); }
        })();
        return () => { if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop()); };
    }, []);
    if (err) return <div style={{ background: 'var(--clr-input-bg)', borderRadius: '8px', aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--clr-text-muted)' }}><XCircle size={20} /></div>;
    return <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', borderRadius: '8px', border: '2px solid var(--clr-primary)', objectFit: 'cover', aspectRatio: '4/3', display: 'block' }} />;
};

export default ExitGate;
