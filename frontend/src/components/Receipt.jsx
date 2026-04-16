import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

import { Star } from 'lucide-react';

const Receipt = ({ data }) => {
    return (
        <div className="receipt-content" style={{
            width: '320px',
            padding: '24px',
            backgroundColor: '#fff',
            fontFamily: 'monospace',
            color: '#1e293b',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            margin: '0 auto'
        }}>
            <div style={{ textAlign: 'center', borderBottom: '2px dashed #cbd5e1', paddingBottom: '15px' }}>
                <h2 style={{ margin: '0', color: '#0f172a', fontFamily: 'Outfit, sans-serif', fontSize: '1.5rem' }}>GRIYA</h2>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#64748b' }}>Smart Parking System</p>
            </div>

            <div style={{ padding: '20px 0', fontSize: '14px', lineHeight: '1.8' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>No. Transaksi:</span>
                    <strong>#{data.id_parkir}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Plat Nomor:</span>
                    <strong>{data.plat_nomor}</strong>
                </div>
                {data.jenis_kendaraan && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#64748b' }}>Jenis:</span>
                        <strong>{data.jenis_kendaraan.toUpperCase()}</strong>
                    </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Waktu Masuk:</span>
                    <span style={{ textAlign: 'right', fontWeight: '500' }}>{data.waktu_masuk}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#64748b' }}>Waktu Keluar:</span>
                    <span style={{ textAlign: 'right', fontWeight: '500' }}>{data.waktu_keluar}</span>
                </div>
                <hr style={{ border: 'none', borderTop: '1px dashed #cbd5e1', margin: '15px 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px' }}>
                    <span style={{ color: '#64748b' }}>Durasi:</span>
                    <strong>{data.durasi_jam} Jam</strong>
                </div>
            </div>

            <div style={{ textAlign: 'center', padding: '10px 0', borderTop: '2px dashed #cbd5e1', borderBottom: '2px dashed #cbd5e1', marginBottom: '15px' }}>
                <QRCodeSVG value={data.plat_nomor} size={100} style={{ margin: '0 auto' }} />
                <p style={{ fontSize: '10px', color: '#94a3b8', margin: '5px 0 0 0' }}>Scan untuk auto-fill Gate Keluar</p>
            </div>

            <div style={{
                backgroundColor: data.is_member ? '#f0fdf4' : '#f8fafc',
                padding: '15px',
                textAlign: 'center',
                borderRadius: '8px',
                border: data.is_member ? '2px solid #22c55e' : '1px solid #e2e8f0'
            }}>
                <p style={{ margin: '0', fontSize: '12px', color: '#64748b', fontWeight: '600', letterSpacing: '1px' }}>TOTAL BAYAR</p>
                <h1 style={{ margin: '5px 0 0 0', color: '#10b981', fontSize: '1.8rem' }}>
                    Rp {Number(data.biaya_total).toLocaleString('id-ID')}
                </h1>
                {data.is_member && (
                    <div style={{ marginTop: '8px', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#22c55e', color: 'white', padding: '4px 12px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold', letterSpacing: '1px' }}>
                        <Star size={12} fill="currentColor" /> MEMBER VIP
                    </div>
                )}
            </div>

            <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '11px', color: '#94a3b8', lineHeight: '1.5' }}>
                <p style={{ margin: '2px 0' }}>Terima kasih atas kunjungan Anda.</p>
                <p style={{ margin: '2px 0' }}>Semoga selamat sampai tujuan!</p>
            </div>
        </div>
    );
};

export default Receipt;
