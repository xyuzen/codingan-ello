import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import { getOwnerLaporan } from '../services/api';
import {
    Settings,
    Printer,
    Coins,
    Car,
    Bike,
    FileSpreadsheet,
    Loader2,
    Inbox,
    TrendingUp,
    LogOut,
    Clock,
    Zap,
    Download,
    Timer,
    Ticket
} from 'lucide-react';

const OwnerDashboard = () => {
    const navigate = useNavigate();
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({ total_income: 0, total_vehicles: 0 });
    const [loading, setLoading] = useState(false);

    // Default filter: Hari ini (Today)
    const today = new Date().toISOString().split('T')[0];
    const [filter, setFilter] = useState({
        startDate: today,
        endDate: today
    });

    useEffect(() => {
        fetchLaporan();
    }, []);

    const fetchLaporan = async () => {
        setLoading(true);
        const res = await getOwnerLaporan(filter.startDate, filter.endDate);
        if (res.success) {
            setTransactions(res.data);
            setSummary(res.summary);
        }
        setLoading(false);
    };

    const handleFilterChange = (e) => {
        setFilter({ ...filter, [e.target.name]: e.target.value });
    };

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    // Logic 1: Proses Data Tren Pendapatan Harian
    const revenueData = useMemo(() => {
        const dailyMap = {};
        transactions.forEach(t => {
            const date = t.waktu_keluar.split(' ')[0];
            dailyMap[date] = (dailyMap[date] || 0) + Number(t.biaya_total);
        });
        return Object.keys(dailyMap).sort().map(d => ({
            name: d.split('-').slice(1).reverse().join('/'),
            revenue: dailyMap[d]
        }));
    }, [transactions]);

    // Logic 2: Proses Data Jam Sibuk
    const trafficData = useMemo(() => {
        const hourlyMap = {};
        for (let i = 0; i < 24; i++) hourlyMap[i.toString().padStart(2, '0') + ':00'] = 0;
        transactions.forEach(t => {
            const hour = t.waktu_keluar.split(' ')[1].split(':')[0] + ':00';
            hourlyMap[hour]++;
        });
        return Object.keys(hourlyMap).sort().map(h => ({ name: h, count: hourlyMap[h] }));
    }, [transactions]);

    // Logic 3: Komposisi Kendaraan
    const vehicleData = useMemo(() => {
        let mobil = 0, motor = 0;
        transactions.forEach(t => {
            if (t.jenis_kendaraan === 'mobil') mobil++;
            else motor++;
        });
        return [
            { name: 'Mobil', value: mobil, color: '#0ea5e9' },
            { name: 'Motor', value: motor, color: '#6366f1' }
        ];
    }, [transactions]);

    // Logic 4: Advanced KPIs
    const advancedKPIs = useMemo(() => {
        if (transactions.length === 0) return { avgDuration: 0, avgRevenue: 0 };
        const totalDuration = transactions.reduce((acc, t) => acc + parseFloat(t.durasi_jam || 0), 0);
        return {
            avgDuration: (totalDuration / transactions.length).toFixed(1),
            avgRevenue: summary.total_vehicles > 0 ? Math.round(summary.total_income / summary.total_vehicles) : 0
        };
    }, [transactions, summary]);

    // Logic 5: Export CSV
    const handleExportCSV = () => {
        if (transactions.length === 0) return;
        const headers = ["ID Parkir", "Plat Nomor", "Jenis", "Waktu Masuk", "Waktu Keluar", "Durasi (Jam)", "Total Tagihan (Rp)"];
        const rows = transactions.map(t => [
            t.id_parkir,
            t.plat_nomor,
            t.jenis_kendaraan,
            t.waktu_masuk,
            t.waktu_keluar,
            t.durasi_jam,
            t.biaya_total
        ]);
        const csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n" 
            + rows.map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Laporan_GriyaParking_${filter.startDate}_sd_${filter.endDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div style={{ backgroundColor: 'var(--clr-bg)', minHeight: '100vh', color: 'var(--clr-text-main)', padding: '2rem 1rem' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

                {/* Header Branding */}
                <header className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                            src="/griyalogo.png"
                            alt="Logo"
                            style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                        />
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '1.6rem', fontWeight: '800', letterSpacing: '-0.05em', lineHeight: '1.1' }}>
                                <span style={{ color: 'var(--clr-primary)' }}>griya</span>
                                <span style={{ color: 'var(--clr-success)' }}>mart</span>
                                <span style={{ color: 'var(--clr-text-muted)', fontSize: '1.1rem', marginLeft: '0.4rem', fontWeight: '500' }}>Parking</span>
                            </span>
                            <span style={{ color: 'var(--clr-text-muted)', fontSize: '0.85rem' }}>Dashboard Eksekutif (Owner)</span>
                        </div>
                    </div>

                    <button onClick={handleLogout} className="btn btn-outline no-print" style={{ borderColor: 'var(--clr-danger)', color: 'var(--clr-danger)', borderRadius: '2rem', padding: '0.5rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <LogOut size={16} /> Keluar
                    </button>
                </header>

                <main>
                    {/* Filter Section */}
                    <div className="glass-card no-print" style={{ marginBottom: '2rem', padding: '1.5rem 2rem' }}>
                        <h2 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Settings size={20} className="color-primary" /> Parameter Laporan
                        </h2>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                            <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
                                <label className="form-label">Tanggal Mulai</label>
                                <input type="date" name="startDate" className="form-input" value={filter.startDate} onChange={handleFilterChange} />
                            </div>
                            <div className="form-group" style={{ flex: 1, minWidth: '200px', marginBottom: 0 }}>
                                <label className="form-label">Tanggal Akhir</label>
                                <input type="date" name="endDate" className="form-input" value={filter.endDate} onChange={handleFilterChange} />
                            </div>
                            <button onClick={fetchLaporan} className="btn btn-primary" style={{ height: '45px', minWidth: '120px', borderRadius: '0.5rem' }} disabled={loading}>
                                {loading ? 'Memuat...' : 'Terapkan'}
                            </button>
                            <button onClick={handleExportCSV} className="btn btn-outline" style={{ height: '45px', minWidth: '120px', borderRadius: '0.5rem', borderColor: '#0ea5e9', color: '#0ea5e9', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }} disabled={transactions.length === 0 || loading}>
                                <Download size={18} /> Export CSV
                            </button>
                            <button onClick={() => window.print()} className="btn btn-outline" style={{ height: '45px', minWidth: '120px', borderRadius: '0.5rem', borderColor: 'var(--clr-success)', color: 'var(--clr-success)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                                <Printer size={18} /> Cetak PDF
                            </button>
                        </div>
                    </div>

                    {/* KPI Summary Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                        <div className="glass-card" style={{
                            display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '2rem',
                            background: 'linear-gradient(135deg, rgba(230,28,36,0.1) 0%, rgba(26,26,26,0.6) 100%)',
                            borderLeft: '4px solid var(--clr-primary)'
                        }}>
                            <div style={{ color: 'var(--clr-primary)', filter: 'drop-shadow(0 0 10px rgba(230,28,36,0.4))' }}><Coins size={48} /></div>
                            <div>
                                <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--clr-text-muted)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Pendapatan</p>
                                <h2 style={{ margin: '0.5rem 0 0 0', color: 'var(--clr-text-main)', fontSize: '2.5rem', fontWeight: '800' }}>
                                    Rp {Number(summary.total_income).toLocaleString('id-ID')}
                                </h2>
                            </div>
                        </div>

                        <div className="glass-card" style={{
                            display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '2rem',
                            background: 'linear-gradient(135deg, rgba(27,170,84,0.1) 0%, rgba(26,26,26,0.6) 100%)',
                            borderLeft: '4px solid var(--clr-success)'
                        }}>
                            <div style={{ color: 'var(--clr-success)', filter: 'drop-shadow(0 0 10px rgba(27,170,84,0.4))' }}><Car size={48} /></div>
                            <div>
                                <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--clr-text-muted)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Kendaraan Selesai Parkir</p>
                                <h2 style={{ margin: '0.5rem 0 0 0', color: 'var(--clr-text-main)', fontSize: '2.5rem', fontWeight: '800' }}>
                                    {summary.total_vehicles} <span style={{ fontSize: '1rem', color: 'var(--clr-text-muted)', fontWeight: '500' }}>Unit</span>
                                </h2>
                            </div>
                        </div>

                        <div className="glass-card" style={{
                            display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '2rem',
                            background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(26,26,26,0.6) 100%)',
                            borderLeft: '4px solid #6366f1'
                        }}>
                            <div style={{ color: '#6366f1', filter: 'drop-shadow(0 0 10px rgba(99,102,241,0.4))' }}><Timer size={48} /></div>
                            <div>
                                <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--clr-text-muted)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Rata-rata Durasi</p>
                                <h2 style={{ margin: '0.5rem 0 0 0', color: 'var(--clr-text-main)', fontSize: '2.5rem', fontWeight: '800' }}>
                                    {advancedKPIs.avgDuration} <span style={{ fontSize: '1rem', color: 'var(--clr-text-muted)', fontWeight: '500' }}>Jam</span>
                                </h2>
                            </div>
                        </div>

                        <div className="glass-card" style={{
                            display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '2rem',
                            background: 'linear-gradient(135deg, rgba(14,165,233,0.1) 0%, rgba(26,26,26,0.6) 100%)',
                            borderLeft: '4px solid #0ea5e9'
                        }}>
                            <div style={{ color: '#0ea5e9', filter: 'drop-shadow(0 0 10px rgba(14,165,233,0.4))' }}><Ticket size={48} /></div>
                            <div>
                                <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--clr-text-muted)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Rata-rata Biaya / Tiket</p>
                                <h2 style={{ margin: '0.5rem 0 0 0', color: 'var(--clr-text-main)', fontSize: '2.5rem', fontWeight: '800' }}>
                                    Rp {Number(advancedKPIs.avgRevenue).toLocaleString('id-ID')}
                                </h2>
                            </div>
                        </div>
                    </div>

                    {/* Analytics Graphics Section */}
                    {!loading && transactions.length > 0 && (
                        <div className="no-print" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                            
                            {/* Chart 1: Revenue Trend */}
                            <div className="glass-card" style={{ padding: '1.5rem' }}>
                                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                                    <TrendingUp size={18} className="color-primary" /> Tren Pendapatan Harian
                                </h3>
                                <div style={{ height: '240px', width: '100%' }}>
                                    <ResponsiveContainer>
                                        <AreaChart data={revenueData}>
                                            <defs>
                                                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="var(--clr-primary)" stopOpacity={0.3}/>
                                                    <stop offset="95%" stopColor="var(--clr-primary)" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                                            <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `Rp${val/1000}k`} />
                                            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                                            <Area type="monotone" dataKey="revenue" stroke="var(--clr-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Chart 2: Peak Hours */}
                            <div className="glass-card" style={{ padding: '1.5rem' }}>
                                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                                    <Clock size={18} className="color-success" /> Analisis Jam Sibuk
                                </h3>
                                <div style={{ height: '240px', width: '100%' }}>
                                    <ResponsiveContainer>
                                        <BarChart data={trafficData}>
                                            <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                                            <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                                            <Bar dataKey="count" fill="var(--clr-success)" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Chart 3: Proporsi Kendaraan */}
                            <div className="glass-card" style={{ padding: '1.5rem' }}>
                                <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.1rem' }}>
                                    <Car size={18} style={{ color: '#0ea5e9' }} /> Komposisi Kendaraan
                                </h3>
                                <div style={{ height: '240px', width: '100%' }}>
                                    <ResponsiveContainer>
                                        <PieChart>
                                            <Pie
                                                data={vehicleData}
                                                innerRadius={60}
                                                outerRadius={90}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {vehicleData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }} />
                                            <Legend verticalAlign="bottom" height={36}/>
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Transaction Table */}
                    <div className="glass-card" style={{ padding: '2rem' }}>
                        <h2 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--clr-border)', paddingBottom: '0.5rem', fontSize: '1.3rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <FileSpreadsheet size={24} className="color-primary" /> Rincian Transaksi <span style={{ fontSize: '0.9rem', color: 'var(--clr-text-muted)', fontWeight: 'normal' }}>({filter.startDate} s/d {filter.endDate})</span>
                        </h2>

                        {loading ? (
                            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--clr-text-muted)' }}>
                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
                                    <Loader2 size={48} className="animate-spin color-primary" />
                                </div>
                                <div style={{ marginTop: '1rem' }}>Mengkalkulasi Laporan...</div>
                            </div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '2px solid var(--clr-border)' }}>
                                            <th style={{ padding: '1rem', color: 'var(--clr-text-muted)', fontWeight: '600' }}>ID</th>
                                            <th style={{ padding: '1rem', color: 'var(--clr-text-muted)', fontWeight: '600' }}>Plat Nomor</th>
                                            <th style={{ padding: '1rem', color: 'var(--clr-text-muted)', fontWeight: '600' }}>Jenis</th>
                                            <th style={{ padding: '1rem', color: 'var(--clr-text-muted)', fontWeight: '600' }}>Waktu Masuk</th>
                                            <th style={{ padding: '1rem', color: 'var(--clr-text-muted)', fontWeight: '600' }}>Waktu Keluar</th>
                                            <th style={{ padding: '1rem', color: 'var(--clr-text-muted)', fontWeight: '600' }}>Durasi</th>
                                            <th style={{ padding: '1rem', color: 'var(--clr-text-muted)', fontWeight: '600', textAlign: 'right' }}>Total Tagihan</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transactions.map(t => (
                                            <tr key={t.id_parkir} style={{ borderBottom: '1px solid var(--clr-border)', transition: 'background 0.2s ease' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.02)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                                <td style={{ padding: '1rem', color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>#{t.id_parkir}</td>
                                                <td style={{ padding: '1rem', fontWeight: 'bold', color: 'var(--clr-text-main)' }}>
                                                    <span style={{ border: '1px solid var(--clr-border)', padding: '0.2rem 0.6rem', borderRadius: '0.3rem', backgroundColor: 'var(--clr-input-bg)' }}>
                                                        {t.plat_nomor}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem', textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    {t.jenis_kendaraan === 'mobil' ? <Car size={16} /> : <Bike size={16} />}
                                                    {t.jenis_kendaraan}
                                                </td>
                                                <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--clr-text-muted)' }}>{t.waktu_masuk}</td>
                                                <td style={{ padding: '1rem', fontSize: '0.9rem', color: 'var(--clr-text-muted)' }}>{t.waktu_keluar}</td>
                                                <td style={{ padding: '1rem' }}><span style={{ backgroundColor: 'rgba(255,255,255,0.05)', padding: '0.3rem 0.6rem', borderRadius: '1rem', fontSize: '0.85rem' }}>{t.durasi_jam} Jam</span></td>
                                                <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', color: 'var(--clr-success)', fontSize: '1.1rem' }}>
                                                    Rp {Number(t.biaya_total).toLocaleString('id-ID')}
                                                </td>
                                            </tr>
                                        ))}
                                        {transactions.length === 0 && (
                                            <tr>
                                                <td colSpan="7" style={{ padding: '3rem', textAlign: 'center', color: 'var(--clr-text-muted)' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', opacity: 0.5 }}>
                                                        <Inbox size={48} />
                                                    </div>
                                                    {filter.startDate && filter.endDate ? 'Tidak ada transaksi selesai pada rentang tanggal ini.' : 'Silakan pilih rentang tanggal.'}
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </main>

                <footer className="no-print" style={{ textAlign: 'center', marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid var(--clr-border)', color: 'var(--clr-text-muted)', fontSize: '0.85rem' }}>
                    &copy; {new Date().getFullYear()} GRIYA Smart Parking. Laporan dikelola murni oleh sistem otomasi.
                </footer>

                <style>
                    {`
                        @media print {
                            body { background: white !important; margin: 0; padding: 0 }
                            .no-print { display: none !important; }
                            .glass-card { background: none !important; box-shadow: none !important; border: 1px solid #ccc !important; break-inside: avoid; margin-bottom: 2rem; color: black !important; padding: 1rem !important; }
                            th, td, p, h2, h3, h1, span { color: black !important; }
                            td[style*="var(--clr-success)"] { color: black !important; }
                            td[style*="var(--clr-text-muted)"] { color: #555 !important; }
                        }
                    `}
                </style>
            </div>
        </div>
    );
};

export default OwnerDashboard;
