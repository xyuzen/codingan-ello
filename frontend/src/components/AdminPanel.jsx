import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
    getAdminStats,
    getAdminLogs,
    getAreas,
    getTarifs,
    updateAreaContent,
    updateTarifContent,
    getMembers,
    addMember,
    updateMemberStatus,
    getUsers,
    addUser,
    updateUserStatus,
    deleteUser,
    getKendaraan,
    updateKendaraan,
    deleteKendaraan,
    getLiveParking
} from '../services/api';
import AdminMonitoring from './AdminMonitoring';
import {
    LayoutDashboard,
    ClipboardList,
    Settings,
    Users,
    UserSquare2,
    CarFront,
    Cctv,
    Camera,
    Bike,
    Car,
    RefreshCw,
    LogOut,
    Info,
    Printer
} from 'lucide-react';

const AdminPanel = () => {
    const navigate = useNavigate();
    const [subTab, setSubTab] = useState('overview');

    // Data States
    const [stats, setStats] = useState({ active_parking: 0, today_income: 0, today_in: 0, today_out: 0 });
    const [logs, setLogs] = useState([]);
    const [areas, setAreas] = useState([]);
    const [tarifs, setTarifs] = useState([]);
    const [members, setMembers] = useState([]);
    const [users, setUsers] = useState([]);
    const [kendaraans, setKendaraans] = useState([]);
    const [liveParking, setLiveParking] = useState([]);

    // UI States
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [editMode, setEditMode] = useState({ type: null, id: null });
    const [editValue, setEditValue] = useState('');
    const [showQRModal, setShowQRModal] = useState(null);

    // New Member Form State
    const [newMember, setNewMember] = useState({
        plat_nomor: '',
        nama_pemilik: '',
        no_hp: '',
        durasi_bulan: 1
    });

    // New User State
    const [newUser, setNewUser] = useState({ nama_lengkap: '', username: '', password: '', role: 'petugas' });

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        setLoading(true);
        const [statsRes, logsRes, areasRes, tarifsRes, membersRes, usersRes, kendaraansRes, liveRes] = await Promise.all([
            getAdminStats(),
            getAdminLogs(),
            getAreas(),
            getTarifs(),
            getMembers(),
            getUsers(),
            getKendaraan(),
            getLiveParking()
        ]);

        if (statsRes.success) setStats(statsRes.data);
        if (logsRes.success) setLogs(logsRes.data);
        if (areasRes.success) setAreas(areasRes.data);
        if (tarifsRes.success) setTarifs(tarifsRes.data);
        if (membersRes.success) setMembers(membersRes.data);
        if (usersRes?.success) setUsers(usersRes.data);
        if (kendaraansRes?.success) setKendaraans(kendaraansRes.data);
        if (liveRes?.success) setLiveParking(liveRes.data);

        setLoading(false);
    };

    const handleMemberFormChange = (e) => {
        setNewMember({
            ...newMember,
            [e.target.name]: e.target.value
        });
    };

    const handleAddMember = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        // Calculate expiration date
        const today = new Date();
        today.setMonth(today.getMonth() + parseInt(newMember.durasi_bulan));
        const berlaku_sampai = today.toISOString().split('T')[0];

        const payload = { ...newMember, berlaku_sampai };

        const res = await addMember(payload);
        if (res.success) {
            setMessage({ type: 'success', text: res.message });
            setNewMember({ plat_nomor: '', nama_pemilik: '', no_hp: '', durasi_bulan: 1 });
            fetchAllData();
        } else {
            setMessage({ type: 'error', text: res.message });
        }
    };

    const handleToggleMemberStatus = async (id_member) => {
        setMessage({ type: '', text: '' });
        const res = await updateMemberStatus(id_member);
        if (res.success) {
            setMessage({ type: 'success', text: res.message });
            fetchAllData();
        } else {
            setMessage({ type: 'error', text: res.message });
        }
    };

    const handleEditSave = async (type, item) => {
        setMessage({ type: '', text: '' });

        if (type === 'area') {
            const res = await updateAreaContent({
                id_area: item.id_area,
                kapasitas: parseInt(editValue.kapasitas ?? editValue),
                jenis_kendaraan: editValue.jenis_kendaraan ?? 'all',
                id_user: 1
            });
            if (res.success) {
                setMessage({ type: 'success', text: res.message });
                setEditMode({ type: null, id: null });
                fetchAllData();
            } else {
                setMessage({ type: 'error', text: res.message });
            }
        }
        else if (type === 'tarif') {
            // editValue untuk tarif selalu number/string biasa (bukan object)
            const rawVal = typeof editValue === 'object' ? 0 : editValue;
            const res = await updateTarifContent({
                id_tarif: item.id_tarif,
                tarif_per_jam: parseFloat(rawVal),
                id_user: 1
            });
            if (res.success) {
                setMessage({ type: 'success', text: res.message });
                setEditMode({ type: null, id: null });
                fetchAllData();
            } else {
                setMessage({ type: 'error', text: res.message });
            }
        }
        else if (type === 'kendaraan') {
            const res = await updateKendaraan({
                id_kendaraan: item.id_kendaraan,
                plat_nomor: editValue.plat_nomor,
                jenis_kendaraan: editValue.jenis_kendaraan,
                warna: editValue.warna,
                pemilik: editValue.pemilik
            });
            if (res.success) {
                setMessage({ type: 'success', text: res.message });
                setEditMode({ type: null, id: null });
                fetchAllData();
            } else {
                setMessage({ type: 'error', text: res.message });
            }
        }
    };

    const handleUserFormChange = (e) => {
        setNewUser({ ...newUser, [e.target.name]: e.target.value });
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });
        const res = await addUser(newUser);
        if (res.success) {
            setMessage({ type: 'success', text: res.message });
            setNewUser({ nama_lengkap: '', username: '', password: '', role: 'petugas' });
            fetchAllData();
        } else {
            setMessage({ type: 'error', text: res.message });
        }
    };

    const handleToggleUserStatus = async (id_user) => {
        setMessage({ type: '', text: '' });
        const res = await updateUserStatus(id_user);
        if (res.success) {
            setMessage({ type: 'success', text: res.message });
            fetchAllData();
        } else {
            setMessage({ type: 'error', text: res.message });
        }
    };

    const handleDeleteUserAction = async (id_user) => {
        if (!window.confirm("Yakin ingin menghapus user ini?")) return;
        setMessage({ type: '', text: '' });
        const res = await deleteUser(id_user);
        if (res.success) {
            setMessage({ type: 'success', text: res.message });
            fetchAllData();
        } else {
            setMessage({ type: 'error', text: res.message });
        }
    };

    const handleDeleteKendaraanAction = async (id_kendaraan) => {
        if (!window.confirm("Yakin ingin menghapus data kendaraan ini?")) return;
        setMessage({ type: '', text: '' });
        const res = await deleteKendaraan(id_kendaraan);
        if (res.success) {
            setMessage({ type: 'success', text: res.message });
            fetchAllData();
        } else {
            setMessage({ type: 'error', text: res.message });
        }
    };

    const formatRupiah = (angka) => {
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
    };

    if (loading) return <div style={{ textAlign: 'center', padding: '3rem' }}>Memuat Data Admin...</div>;

    return (
        <div className="admin-container" style={{ display: 'flex', gap: '2rem', marginTop: '1rem', minHeight: '600px', alignItems: 'flex-start' }}>

            {/* Sidebar Navigation */}
            <div className="admin-sidebar glass-card" style={{
                width: "260px",
                padding: "1.5rem",
                position: "sticky",
                top: "1rem",
                height: "calc(100vh - 2rem)",
                display: "flex",
                flexDirection: "column"
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.8rem' }}>
                    <img
                        src="/griyalogo.png"
                        alt="Logo"
                        style={{ width: '32px', height: '32px', objectFit: 'contain' }}
                    />
                    <h3 style={{ margin: 0, color: 'var(--clr-primary)', fontSize: '1.1rem' }}>Menu Admin</h3>
                </div>
                <ul style={{ 
                    listStyle: "none", 
                    padding: "0 0.5rem 0 0", 
                    display: "flex", 
                    flexDirection: "column", 
                    gap: "0.5rem", 
                    flex: 1, 
                    overflowY: "auto" 
                }}>
                    <li>
                        <button
                            className={`btn ${subTab === 'overview' ? 'btn-primary' : ''}`}
                            style={{ width: '100%', textAlign: 'left', background: subTab === 'overview' ? '' : 'transparent', color: subTab === 'overview' ? 'white' : 'var(--clr-text-main)', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                            onClick={() => setSubTab('overview')}
                        >
                            <LayoutDashboard size={18} /> Overview
                        </button>
                    </li>
                    <li>
                        <button
                            className={`btn ${subTab === 'logs' ? 'btn-primary' : ''}`}
                            style={{ width: '100%', textAlign: 'left', background: subTab === 'logs' ? '' : 'transparent', color: subTab === 'logs' ? 'white' : 'var(--clr-text-main)', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                            onClick={() => setSubTab('logs')}
                        >
                            <ClipboardList size={18} /> Log Aktivitas
                        </button>
                    </li>
                    <li>
                        <button
                            className={`btn ${subTab === 'manage' ? 'btn-primary' : ''}`}
                            style={{ width: '100%', textAlign: 'left', background: subTab === 'manage' ? '' : 'transparent', color: subTab === 'manage' ? 'white' : 'var(--clr-text-main)', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                            onClick={() => setSubTab('manage')}
                        >
                            <Settings size={18} /> Kelola Area & Tarif
                        </button>
                    </li>
                    <li>
                        <button
                            className={`btn ${subTab === 'membership' ? 'btn-primary' : ''}`}
                            style={{ width: '100%', textAlign: 'left', background: subTab === 'membership' ? '' : 'transparent', color: subTab === 'membership' ? 'white' : 'var(--clr-text-main)', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                            onClick={() => setSubTab('membership')}
                        >
                            <Users size={18} /> Membership
                        </button>
                    </li>
                    <li>
                        <button
                            className={`btn ${subTab === 'users' ? 'btn-primary' : ''}`}
                            style={{ width: '100%', textAlign: 'left', background: subTab === 'users' ? '' : 'transparent', color: subTab === 'users' ? 'white' : 'var(--clr-text-main)', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                            onClick={() => setSubTab('users')}
                        >
                            <UserSquare2 size={18} /> Kelola User
                        </button>
                    </li>
                    <li>
                        <button
                            className={`btn ${subTab === 'kendaraan' ? 'btn-primary' : ''}`}
                            style={{ width: '100%', textAlign: 'left', background: subTab === 'kendaraan' ? '' : 'transparent', color: subTab === 'kendaraan' ? 'white' : 'var(--clr-text-main)', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                            onClick={() => setSubTab('kendaraan')}
                        >
                            <CarFront size={18} /> Daftar Kendaraan
                        </button>
                    </li>
                    <li>
                        <button
                            className={`btn ${subTab === 'monitor' ? 'btn-primary' : ''}`}
                            style={{ width: '100%', textAlign: 'left', background: subTab === 'monitor' ? '' : 'transparent', color: subTab === 'monitor' ? 'white' : 'var(--clr-text-main)', boxShadow: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}
                            onClick={() => setSubTab('monitor')}
                        >
                            <Cctv size={18} /> Monitoring Live
                        </button>
                    </li>
                </ul>

                <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
                    <button
                        className="btn btn-danger"
                        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                        onClick={() => { localStorage.removeItem('user'); navigate('/login'); }}
                    >
                        <LogOut size={18} /> Logout
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="admin-content" style={{ flex: 1 }}>

                {message.text && (
                    <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: '1.5rem' }}>
                        {message.text}
                    </div>
                )}

                {/* TAB: OVERVIEW */}
                {subTab === 'overview' && (
                    <div className="animation-fade-in">
                        <h2 style={{ marginBottom: '1.5rem' }}>Dashboard Overview</h2>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                            <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                                <p style={{ color: 'var(--clr-text-muted)', fontWeight: '600' }}>Kendaraan Masih Parkir</p>
                                <h1 style={{ color: 'var(--clr-primary)', fontSize: '2.5rem', margin: '0.5rem 0' }}>{stats.active_parking}</h1>
                            </div>
                            <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                                <p style={{ color: 'var(--clr-text-muted)', fontWeight: '600' }}>Pendapatan Hari Ini</p>
                                <h1 style={{ color: 'var(--clr-success)', fontSize: '2rem', margin: '0.5rem 0' }}>{formatRupiah(stats.today_income)}</h1>
                            </div>
                            <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center' }}>
                                <p style={{ color: 'var(--clr-text-muted)', fontWeight: '600' }}>Total Masuk / Keluar (Hari ini)</p>
                                <h2 style={{ color: 'var(--clr-text-main)', fontSize: '1.8rem', margin: '0.5rem 0' }}>{stats.today_in} / {stats.today_out}</h2>
                            </div>
                        </div>

                        <div className="glass-card" style={{ maxWidth: '100%' }}>
                            <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem' }}>Kapasitas Area Secara Live</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {areas.map(area => {
                                    const percent = Math.min(100, Math.round((area.terisi / area.kapasitas) * 100));
                                    const isFull = percent >= 100;
                                    return (
                                        <div key={area.id_area}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                                                <strong>{area.nama_area}</strong>
                                                <span>{area.terisi} / {area.kapasitas} ({percent}%)</span>
                                            </div>
                                            <div style={{ height: '10px', background: 'var(--clr-input-bg)', borderRadius: '5px', overflow: 'hidden' }}>
                                                <div style={{ width: `${percent}%`, height: '100%', background: isFull ? 'var(--clr-danger)' : 'var(--clr-primary)' }}></div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                        <div className="glass-card" style={{ maxWidth: '100%', marginTop: '2rem' }}>
                            <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                <Camera size={20} className="color-primary" /> Data Live Kendaraan Parkir
                            </h3>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ background: 'var(--clr-input-bg)', borderBottom: '2px solid var(--clr-border)' }}>
                                            <th style={{ padding: '1rem' }}>Foto Masuk</th>
                                            <th style={{ padding: '1rem' }}>Plat Nomor</th>
                                            <th style={{ padding: '1rem' }}>Jenis</th>
                                            <th style={{ padding: '1rem' }}>Waktu Masuk</th>
                                            <th style={{ padding: '1rem' }}>Durasi Parkir</th>
                                            <th style={{ padding: '1rem' }}>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {liveParking.map(v => (
                                            <tr key={v.id_parkir} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                                                <td style={{ padding: '0.5rem 1rem' }}>
                                                    {v.foto_masuk ? (
                                                        <img
                                                            src={v.foto_masuk}
                                                            alt={`Foto ${v.plat_nomor}`}
                                                            style={{
                                                                width: '72px', height: '54px',
                                                                objectFit: 'cover',
                                                                borderRadius: '6px',
                                                                border: '2px solid var(--clr-border)',
                                                                cursor: 'pointer'
                                                            }}
                                                            onClick={() => {
                                                                const w = window.open('', '_blank', 'width=720,height=560');
                                                                w.document.write(`<!DOCTYPE html><html><head><title>Foto ${v.plat_nomor}</title><style>body{margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;background:#0f172a;font-family:sans-serif;} img{max-width:700px;max-height:500px;border-radius:12px;border:2px solid #334155;} p{color:#94a3b8;font-size:14px;margin-top:12px;}</style></head><body><img src="${v.foto_masuk}" alt="Foto ${v.plat_nomor}"/><p>Plat: <strong style="color:#e2e8f0">${v.plat_nomor}</strong> · Masuk: ${v.waktu_masuk_formatted}</p></body></html>`);
                                                            }}
                                                            title="Klik untuk perbesar"
                                                        />
                                                    ) : (
                                                        <div style={{ width: '72px', height: '54px', background: 'var(--clr-input-bg)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', color: 'var(--clr-text-muted)', border: '2px dashed var(--clr-border)' }}>
                                                            No foto
                                                        </div>
                                                    )}
                                                </td>
                                                <td style={{ padding: '1rem', fontWeight: 'bold' }}>{v.plat_nomor}</td>
                                                <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{v.jenis_kendaraan}</td>
                                                <td style={{ padding: '1rem', color: 'var(--clr-text-muted)' }}>{v.waktu_masuk_formatted}</td>
                                                <td style={{ padding: '1rem' }}>{v.durasi_live}</td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span style={{ padding: '0.2rem 0.5rem', background: 'var(--clr-primary)', color: 'white', borderRadius: '4px', fontSize: '12px' }}>
                                                        Berada di Dalam
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                        {liveParking.length === 0 && (
                                            <tr><td colSpan="6" style={{ padding: '1rem', textAlign: 'center' }}>Tidak ada kendaraan yang sedang parkir.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: MONITORING */}
                {subTab === 'monitor' && (
                    <AdminMonitoring areas={areas} />
                )}

                {/* TAB: LOGS */}
                {subTab === 'logs' && (
                    <div className="animation-fade-in glass-card" style={{ maxWidth: '100%' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Log Aktivitas Sistem</h2>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'var(--clr-input-bg)', borderBottom: '2px solid var(--clr-border)' }}>
                                        <th style={{ padding: '1rem' }}>Waktu</th>
                                        <th style={{ padding: '1rem' }}>Aktivitas</th>
                                        <th style={{ padding: '1rem' }}>User</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.map(log => (
                                        <tr key={log.id_log} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                                            <td style={{ padding: '1rem', color: 'var(--clr-text-muted)' }}>{log.waktu_aktivitas}</td>
                                            <td style={{ padding: '1rem' }}>{log.aktivitas}</td>
                                            <td style={{ padding: '1rem' }}>{log.user}</td>
                                        </tr>
                                    ))}
                                    {logs.length === 0 && (
                                        <tr><td colSpan="3" style={{ padding: '1rem', textAlign: 'center' }}>Tidak ada log aktivitas.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB: MANAGEMENT */}
                {subTab === 'manage' && (
                    <div className="animation-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                        {/* Area Management */}
                        <div className="glass-card" style={{ maxWidth: '100%' }}>
                            <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem' }}>Manajemen Area Parkir</h2>
                            <p style={{ fontSize: '0.85rem', color: 'var(--clr-text-muted)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <Info size={16} className="color-primary" /> Atur <strong>Tipe Area</strong> agar gate motor dan mobil otomatis diarahkan ke area yang tepat.
                            </p>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'var(--clr-input-bg)' }}>
                                        <th style={{ padding: '1rem' }}>ID</th>
                                        <th style={{ padding: '1rem' }}>Nama Area</th>
                                        <th style={{ padding: '1rem' }}>Tipe Kendaraan</th>
                                        <th style={{ padding: '1rem' }}>Kapasitas</th>
                                        <th style={{ padding: '1rem', textAlign: 'right' }}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {areas.map(area => {
                                        const jenisLabel = {
                                            motor: <><Bike size={14} /> Motor</>,
                                            mobil: <><Car size={14} /> Mobil</>,
                                            all: <><RefreshCw size={14} /> Semua</>,
                                            lainnya: 'Lainnya'
                                        };
                                        const jenisColor = { motor: '#6366f1', mobil: '#0ea5e9', all: 'var(--clr-text-muted)', lainnya: 'var(--clr-text-muted)' };
                                        const isEditing = editMode.type === 'area' && editMode.id === area.id_area;
                                        return (
                                            <tr key={area.id_area} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                                                <td style={{ padding: '1rem' }}>{area.id_area}</td>
                                                <td style={{ padding: '1rem', fontWeight: 'bold' }}>{area.nama_area}</td>
                                                <td style={{ padding: '1rem' }}>
                                                    {isEditing ? (
                                                        <select
                                                            className="form-select"
                                                            style={{ padding: '0.4rem', minWidth: '120px' }}
                                                            value={editValue.jenis_kendaraan || 'all'}
                                                            onChange={e => setEditValue({ ...editValue, jenis_kendaraan: e.target.value })}
                                                        >
                                                            <option value="all">Semua</option>
                                                            <option value="motor">Motor</option>
                                                            <option value="mobil">Mobil</option>
                                                            <option value="lainnya">Lainnya</option>
                                                        </select>
                                                    ) : (
                                                        <span style={{ padding: '0.2rem 0.7rem', borderRadius: '20px', fontSize: '0.82rem', fontWeight: '700', color: jenisColor[area.jenis_kendaraan || 'all'], background: jenisColor[area.jenis_kendaraan || 'all'] + '20', display: 'flex', alignItems: 'center', gap: '0.4rem', width: 'fit-content' }}>
                                                            {jenisLabel[area.jenis_kendaraan || 'all']}
                                                        </span>
                                                    )}
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    {isEditing ? (
                                                        <input
                                                            type="number"
                                                            className="form-input"
                                                            style={{ padding: '0.5rem', width: '90px' }}
                                                            value={editValue.kapasitas}
                                                            onChange={e => setEditValue({ ...editValue, kapasitas: e.target.value })}
                                                        />
                                                    ) : (
                                                        <span>{area.kapasitas} Slot</span>
                                                    )}
                                                </td>
                                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                    {isEditing ? (
                                                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                            <button className="btn btn-success" style={{ padding: '0.4rem 0.8rem', marginTop: 0 }} onClick={() => handleEditSave('area', area)}>Simpan</button>
                                                            <button className="btn" style={{ padding: '0.4rem 0.8rem', marginTop: 0, background: 'var(--clr-text-muted)' }} onClick={() => setEditMode({ type: null, id: null })}>Batal</button>
                                                        </div>
                                                    ) : (
                                                        <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', marginTop: 0 }}
                                                            onClick={() => { setEditMode({ type: 'area', id: area.id_area }); setEditValue({ kapasitas: area.kapasitas, jenis_kendaraan: area.jenis_kendaraan || 'all' }); }}
                                                        >Edit</button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Tarif Management */}
                        <div className="glass-card" style={{ maxWidth: '100%' }}>
                            <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem' }}>Manajemen Tarif (Per Jam)</h2>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'var(--clr-input-bg)' }}>
                                        <th style={{ padding: '1rem' }}>Jenis Kendaraan</th>
                                        <th style={{ padding: '1rem' }}>Tarif Per Jam</th>
                                        <th style={{ padding: '1rem', textAlign: 'right' }}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {tarifs.map(tarif => (
                                        <tr key={tarif.id_tarif} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                                            <td style={{ padding: '1rem', fontWeight: 'bold' }}>{tarif.jenis_kendaraan.toUpperCase()}</td>
                                            <td style={{ padding: '1rem' }}>
                                                {editMode.type === 'tarif' && editMode.id === tarif.id_tarif ? (
                                                    <input
                                                        type="number"
                                                        className="form-input"
                                                        style={{ padding: '0.5rem', width: '150px' }}
                                                        value={editValue}
                                                        onChange={(e) => setEditValue(e.target.value)}
                                                    />
                                                ) : (
                                                    <span>{formatRupiah(tarif.tarif_per_jam)}</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                {editMode.type === 'tarif' && editMode.id === tarif.id_tarif ? (
                                                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                        <button className="btn btn-success" style={{ padding: '0.4rem 0.8rem', marginTop: 0 }} onClick={() => handleEditSave('tarif', tarif)}>Simpan</button>
                                                        <button className="btn" style={{ padding: '0.4rem 0.8rem', marginTop: 0, background: 'var(--clr-text-muted)' }} onClick={() => setEditMode({ type: null, id: null })}>Batal</button>
                                                    </div>
                                                ) : (
                                                    <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', marginTop: 0 }} onClick={() => { setEditMode({ type: 'tarif', id: tarif.id_tarif }); setEditValue(tarif.tarif_per_jam); }}>Edit</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                    </div>
                )}
                {/* TAB: MEMBERSHIP */}
                {subTab === 'membership' && (
                    <div className="animation-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                        {/* Add Member Form */}
                        <div className="glass-card" style={{ maxWidth: '100%' }}>
                            <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem' }}>Daftarkan Member Baru</h2>
                            <form onSubmit={handleAddMember} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Plat Nomor Kendaraan</label>
                                    <input type="text" name="plat_nomor" className="form-input" value={newMember.plat_nomor} onChange={handleMemberFormChange} placeholder="Contoh: B 1234 CD" required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Nama Pemilik</label>
                                    <input type="text" name="nama_pemilik" className="form-input" value={newMember.nama_pemilik} onChange={handleMemberFormChange} placeholder="Nama Lengkap" required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">No. Handphone</label>
                                    <input type="text" name="no_hp" className="form-input" value={newMember.no_hp} onChange={handleMemberFormChange} placeholder="0812xxxx" required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Durasi Berlangganan</label>
                                    <select name="durasi_bulan" className="form-select" value={newMember.durasi_bulan} onChange={handleMemberFormChange} required>
                                        <option value="1">1 Bulan</option>
                                        <option value="3">3 Bulan</option>
                                        <option value="6">6 Bulan</option>
                                        <option value="12">12 Bulan (1 Tahun)</option>
                                    </select>
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
                                    Pendaftaran Member (Simpan)
                                </button>
                            </form>
                        </div>

                        {/* Member List Table */}
                        <div className="glass-card" style={{ maxWidth: '100%' }}>
                            <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem' }}>Daftar Membership VIP</h2>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ background: 'var(--clr-input-bg)' }}>
                                            <th style={{ padding: '1rem' }}>Plat Nomor</th>
                                            <th style={{ padding: '1rem' }}>Nama Pemilik</th>
                                            <th style={{ padding: '1rem' }}>No HP</th>
                                            <th style={{ padding: '1rem' }}>Masa Berlaku</th>
                                            <th style={{ padding: '1rem' }}>Status</th>
                                            <th style={{ padding: '1rem', textAlign: 'right' }}>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {members.map(member => {
                                            const isExpired = new Date(member.berlaku_sampai) < new Date();
                                            return (
                                                <tr key={member.id_member} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                                                    <td style={{ padding: '1rem', fontWeight: 'bold' }}>{member.plat_nomor}</td>
                                                    <td style={{ padding: '1rem' }}>{member.nama_pemilik}</td>
                                                    <td style={{ padding: '1rem' }}>{member.no_hp}</td>
                                                    <td style={{ padding: '1rem' }}>
                                                        <span style={{ color: isExpired ? 'var(--clr-danger)' : 'var(--clr-text-main)' }}>
                                                            {member.berlaku_sampai}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '1rem' }}>
                                                        {member.status_member === 'aktif' && !isExpired ? (
                                                            <span style={{ padding: '0.2rem 0.5rem', background: 'var(--clr-success)', color: 'white', borderRadius: '4px', fontSize: '12px' }}>Aktif</span>
                                                        ) : member.status_member === 'nonaktif' ? (
                                                            <span style={{ padding: '0.2rem 0.5rem', background: 'var(--clr-text-muted)', color: 'white', borderRadius: '4px', fontSize: '12px' }}>Non-Aktif</span>
                                                        ) : (
                                                            <span style={{ padding: '0.2rem 0.5rem', background: 'var(--clr-danger)', color: 'white', borderRadius: '4px', fontSize: '12px' }}>Expired</span>
                                                        )}
                                                    </td>
                                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                                        <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                                                            <button
                                                                className="btn btn-primary"
                                                                style={{ padding: '0.4rem 0.8rem', marginTop: 0 }}
                                                                onClick={() => setShowQRModal(member)}
                                                            >
                                                                Lihat QR
                                                            </button>
                                                            <button
                                                                className="btn"
                                                                style={{ padding: '0.4rem 0.8rem', marginTop: 0, background: member.status_member === 'aktif' ? 'var(--clr-danger)' : 'var(--clr-success)' }}
                                                                onClick={() => handleToggleMemberStatus(member.id_member)}
                                                            >
                                                                {member.status_member === 'aktif' ? 'Batalkan' : 'Aktifkan'}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {members.length === 0 && (
                                            <tr><td colSpan="6" style={{ padding: '1.5rem', textAlign: 'center' }}>Tidak ada member terdaftar.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: USERS */}
                {subTab === 'users' && (
                    <div className="animation-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        <div className="glass-card" style={{ maxWidth: '100%' }}>
                            <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem' }}>Tambah User Baru</h2>
                            <form onSubmit={handleAddUser} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: '1rem' }}>
                                <div className="form-group">
                                    <label className="form-label">Nama Lengkap</label>
                                    <input type="text" name="nama_lengkap" className="form-input" value={newUser.nama_lengkap} onChange={handleUserFormChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Username</label>
                                    <input type="text" name="username" className="form-input" value={newUser.username} onChange={handleUserFormChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Password</label>
                                    <input type="password" name="password" className="form-input" value={newUser.password} onChange={handleUserFormChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Level / Role</label>
                                    <select name="role" className="form-select" value={newUser.role} onChange={handleUserFormChange}>
                                        <option value="petugas">Petugas (Gate)</option>
                                        <option value="owner">Owner (Laporan)</option>
                                        <option value="admin">Admin (Kelola Sistem)</option>
                                    </select>
                                </div>
                                <button type="submit" className="btn btn-primary" style={{ gridColumn: '1 / -1' }}>Simpan User Baru</button>
                            </form>
                        </div>

                        <div className="glass-card" style={{ maxWidth: '100%' }}>
                            <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem' }}>Daftar Pengguna Sistem</h2>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ background: 'var(--clr-input-bg)' }}>
                                            <th style={{ padding: '1rem' }}>ID</th>
                                            <th style={{ padding: '1rem' }}>Nama Lengkap</th>
                                            <th style={{ padding: '1rem' }}>Username</th>
                                            <th style={{ padding: '1rem' }}>Role</th>
                                            <th style={{ padding: '1rem' }}>Status</th>
                                            <th style={{ padding: '1rem', textAlign: 'right' }}>Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(u => (
                                            <tr key={u.id_user} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                                                <td style={{ padding: '1rem' }}>{u.id_user}</td>
                                                <td style={{ padding: '1rem', fontWeight: 'bold' }}>{u.nama_lengkap}</td>
                                                <td style={{ padding: '1rem' }}>@{u.username}</td>
                                                <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{u.role}</td>
                                                <td style={{ padding: '1rem' }}>
                                                    {u.status_aktif == 1 ? (
                                                        <span style={{ padding: '0.2rem 0.5rem', background: 'var(--clr-success)', color: 'white', borderRadius: '4px', fontSize: '12px' }}>Aktif</span>
                                                    ) : (
                                                        <span style={{ padding: '0.2rem 0.5rem', background: 'var(--clr-danger)', color: 'white', borderRadius: '4px', fontSize: '12px' }}>Non-Aktif</span>
                                                    )}
                                                </td>
                                                <td style={{ padding: '1rem', textAlign: 'right', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                                                    <button className={`btn ${u.status_aktif == 1 ? 'btn-danger' : 'btn-success'}`} style={{ padding: '0.4rem 0.8rem', margin: 0 }} onClick={() => handleToggleUserStatus(u.id_user)}>
                                                        {u.status_aktif == 1 ? 'Blokir' : 'Aktifkan'}
                                                    </button>
                                                    <button className="btn" style={{ padding: '0.4rem 0.8rem', margin: 0, background: 'var(--clr-text-muted)' }} onClick={() => handleDeleteUserAction(u.id_user)}>Hapus</button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB: KENDARAAN */}
                {subTab === 'kendaraan' && (
                    <div className="animation-fade-in glass-card" style={{ maxWidth: '100%' }}>
                        <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem' }}>Daftar Kendaraan Terdata</h2>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: 'var(--clr-input-bg)' }}>
                                        <th style={{ padding: '1rem' }}>Plat Nomor</th>
                                        <th style={{ padding: '1rem' }}>Jenis</th>
                                        <th style={{ padding: '1rem' }}>Warna (Opsional)</th>
                                        <th style={{ padding: '1rem' }}>Pemilik (Opsional)</th>
                                        <th style={{ padding: '1rem', textAlign: 'right' }}>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {kendaraans.map(k => (
                                        <tr key={k.id_kendaraan} style={{ borderBottom: '1px solid var(--clr-border)' }}>
                                            <td style={{ padding: '1rem', fontWeight: 'bold' }}>
                                                {editMode.type === 'kendaraan' && editMode.id === k.id_kendaraan ? (
                                                    <input type="text" className="form-input" style={{ width: '120px' }} value={editValue.plat_nomor} onChange={e => setEditValue({ ...editValue, plat_nomor: e.target.value })} />
                                                ) : k.plat_nomor}
                                            </td>
                                            <td style={{ padding: '1rem', textTransform: 'capitalize' }}>
                                                {editMode.type === 'kendaraan' && editMode.id === k.id_kendaraan ? (
                                                    <input type="text" className="form-input" style={{ width: '80px' }} value={editValue.jenis_kendaraan} onChange={e => setEditValue({ ...editValue, jenis_kendaraan: e.target.value })} />
                                                ) : k.jenis_kendaraan}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                {editMode.type === 'kendaraan' && editMode.id === k.id_kendaraan ? (
                                                    <input type="text" className="form-input" style={{ width: '100px' }} value={editValue.warna} onChange={e => setEditValue({ ...editValue, warna: e.target.value })} />
                                                ) : (k.warna || '-')}
                                            </td>
                                            <td style={{ padding: '1rem' }}>
                                                {editMode.type === 'kendaraan' && editMode.id === k.id_kendaraan ? (
                                                    <input type="text" className="form-input" style={{ width: '100px' }} value={editValue.pemilik} onChange={e => setEditValue({ ...editValue, pemilik: e.target.value })} />
                                                ) : (k.pemilik || '-')}
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right', minWidth: '150px' }}>
                                                {editMode.type === 'kendaraan' && editMode.id === k.id_kendaraan ? (
                                                    <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                                                        <button className="btn btn-success" style={{ padding: '0.4rem 0.8rem', margin: 0 }} onClick={() => handleEditSave('kendaraan', k)}>Simpan</button>
                                                        <button className="btn" style={{ padding: '0.4rem 0.8rem', margin: 0, background: 'var(--clr-text-muted)' }} onClick={() => setEditMode({ type: null, id: null })}>Batal</button>
                                                    </div>
                                                ) : (
                                                    <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                                                        <button className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', margin: 0 }} onClick={() => { setEditMode({ type: 'kendaraan', id: k.id_kendaraan }); setEditValue(k); }}>Edit</button>
                                                        <button className="btn btn-danger" style={{ padding: '0.4rem 0.8rem', margin: 0 }} onClick={() => handleDeleteKendaraanAction(k.id_kendaraan)}>Hapus</button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Print QR Member */}
            {showQRModal && (
                <div className="animation-fade-in" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, backdropFilter: 'blur(4px)' }}>
                    <div style={{ background: 'var(--clr-surface)', padding: '2rem', borderRadius: '12px', width: '300px', display: 'flex', flexDirection: 'column', alignItems: 'center', border: '1px solid var(--clr-border)' }}>
                        <div id="print-qr-area" style={{ background: '#fff', padding: '1rem', borderRadius: '8px', textAlign: 'center', width: '100%', color: '#0f172a' }}>
                            <h3 style={{ margin: '0 0 0.5rem', fontFamily: 'Outfit,sans-serif' }}>VIP MEMBER</h3>
                            <div style={{ background: '#f8fafc', padding: '0.8rem', borderRadius: '8px', border: '1px dashed #cbd5e1', marginBottom: '1rem' }}>
                                <QRCodeSVG value={`MEMBER:${showQRModal.plat_nomor}`} size={160} style={{ margin: '0 auto', display: 'block' }} />
                            </div>
                            <strong style={{ fontSize: '1.2rem', display: 'block', marginBottom: '0.2rem', letterSpacing: '1px' }}>{showQRModal.plat_nomor}</strong>
                            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{showQRModal.nama_pemilik}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', width: '100%', marginTop: '1.5rem' }}>
                            <button className="btn" style={{ flex: 1, background: 'var(--clr-input-bg)', color: 'var(--clr-text-main)' }} onClick={() => setShowQRModal(null)}>Tutup</button>
                            <button className="btn btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }} onClick={() => {
                                const w = window.open('', '_blank', 'width=400,height=500');
                                w.document.write('<html><head><title>Print QR</title><style>body{display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;font-family:sans-serif;}</style></head><body>' + document.getElementById('print-qr-area').outerHTML + '<script>window.onload=()=>{window.print();setTimeout(window.close,500)}</script></body></html>');
                                w.document.close();
                            }}><Printer size={16} /> Cetak</button>
                        </div>
                    </div>
                </div>
            )}

            <style>
                {`
                    .animation-fade-in {
                        animation: fadeIn 0.4s ease-out;
                    }

                    /* Custom Scrollbar for Sidebar */
                    .admin-sidebar ul::-webkit-scrollbar {
                        width: 5px;
                    }
                    .admin-sidebar ul::-webkit-scrollbar-track {
                        background: transparent;
                    }
                    .admin-sidebar ul::-webkit-scrollbar-thumb {
                        background: rgba(255, 255, 255, 0.1);
                        border-radius: 10px;
                    }
                    .admin-sidebar ul::-webkit-scrollbar-thumb:hover {
                        background: var(--clr-primary);
                    }
                `}
            </style>
        </div>
    );
};

export default AdminPanel;
