import React from 'react';
import { statusBadge, avgColors } from './DosenTable';
import { coverGrads } from './DosenCardView';

interface StafDetailDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    staf: any;
    onEdit?: (staf: any) => void;
}

export default function StafDetailDrawer({
    isOpen,
    onClose,
    staf,
    onEdit,
}: StafDetailDrawerProps) {
    if (!staf) return null;

    const initials  = staf.initials || staf.nama.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
    const coverIdx  = Math.abs(staf.nip?.charCodeAt(0) ?? 0) % coverGrads.length;
    const avatarIdx = Math.abs(staf.nip?.charCodeAt(0) ?? 0) % avgColors.length;
    const coverBg   = coverGrads[coverIdx];
    const avatarBg  = avgColors[avatarIdx];

    const divisiColor: Record<string, string> = {
        'Keuangan': 'bp-green',
        'Akademik & Registrar': 'bp-blue',
        'IT & Infrastruktur': 'bp-purple',
        'Kemahasiswaan': 'bp-amber',
        'Perpustakaan': 'bp-teal'
    };

    return (
        <>
            <div
                className={`drawer-overlay ${isOpen ? 'open' : ''}`}
                onClick={onClose}
            />
            <div className={`drawer ${isOpen ? 'open' : ''}`}>

                {/* ── Cover ── */}
                <div className="drawer-cover" style={{ background: coverBg }}>
                    <button className="drawer-close" onClick={onClose} aria-label="Close">
                        <i className="bi bi-x-lg"></i>
                    </button>
                </div>

                {/* ── Avatar + CTA ── */}
                <div className="drawer-avatar-row">
                    {staf.foto_url ? (
                        <img
                            src={staf.foto_url}
                            alt={staf.nama}
                            className="drawer-avatar"
                            style={{ objectFit: 'cover', border: '4px solid #fff', boxShadow: '0 8px 20px rgba(0,0,0,0.1)' }}
                        />
                    ) : (
                        <div className="drawer-avatar" style={{ background: avatarBg }}>
                            {initials}
                        </div>
                    )}
                    <div className="drawer-quick-btns">
                        <a href={`mailto:${staf.email}`} className="dqb dqb-outline text-decoration-none">
                            <i className="bi bi-envelope-fill"></i> Email
                        </a>
                        <a
                            href="#"
                            onClick={(e) => {
                                e.preventDefault();
                                alert(`Kirim pesan ke: ${staf.email}`);
                            }}
                            className="dqb dqb-primary text-decoration-none"
                        >
                            <i className="bi bi-chat-text-fill"></i> Kirim Pesan
                        </a>
                    </div>
                </div>

                <div className="drawer-body">

                    {/* ── Section 1: Identitas ── */}
                    <div className="dw-section">
                        <div className="dw-name">{staf.nama}</div>
                        <div>
                            <span className="dw-nidn">NIP: {staf.nip}</span>
                        </div>
                        <div className="dw-title">
                            {staf.jabatan} · {staf.divisi}
                        </div>
                        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginBottom: '16px' }}>
                            {statusBadge(staf.status || 'Aktif')}
                            <span className="bp bp-indigo">
                                <i className="bi bi-shield-lock-fill me-1"></i>
                                Hak Akses: {staf.role ? staf.role.toUpperCase() : 'ADMIN'}
                            </span>
                        </div>
                    </div>

                    {/* ── Section 2: Informasi Detail ── */}
                    <div className="dw-section">
                        <div className="dw-section-title">
                            <i className="bi bi-info-circle-fill text-primary me-2"></i>Informasi Kepegawaian
                        </div>
                        <div className="info-grid">
                            <div className="info-item">
                                <div className="info-lbl">NIP Staf</div>
                                <div className="info-val" style={{ fontFamily: 'monospace' }}>{staf.nip}</div>
                            </div>
                            <div className="info-item">
                                <div className="info-lbl">Hak Akses (Role)</div>
                                <div className="info-val">{staf.role ? staf.role.toUpperCase() : 'ADMIN'}</div>
                            </div>
                            <div className="info-item full">
                                <div className="info-lbl">Email Staf</div>
                                <div className="info-val">{staf.email || '-'}</div>
                            </div>
                            <div className="info-item">
                                <div className="info-lbl">Divisi / Bagian</div>
                                <div className="info-val">
                                    <span className={`bp ${divisiColor[staf.divisi] || 'bp-gray'}`} style={{ fontSize: '.7rem', padding: '3px 8px' }}>
                                        {staf.divisi}
                                    </span>
                                </div>
                            </div>
                            <div className="info-item">
                                <div className="info-lbl">Jabatan Struktural</div>
                                <div className="info-val">{staf.jabatan || '-'}</div>
                            </div>
                            <div className="info-item">
                                <div className="info-lbl">Masa Kerja</div>
                                <div className="info-val">{staf.masaKerja || '-'}</div>
                            </div>
                            <div className="info-item">
                                <div className="info-lbl">Status Keaktifan</div>
                                <div className="info-val">{staf.status || 'Aktif'}</div>
                            </div>
                        </div>
                    </div>

                    {/* ── Quick Actions ── */}
                    <div className="dw-section" style={{ borderBottom: 'none' }}>
                        <div className="dw-section-title">
                            <i className="bi bi-lightning-charge-fill text-accent me-2"></i>Aksi Cepat
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
                            <button
                                style={{
                                    padding: '11px', border: '1.5px solid var(--border)',
                                    borderRadius: '10px', background: 'rgba(255,255,255,.7)',
                                    fontSize: '.75rem', fontWeight: 700, cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                    color: 'var(--text-dark)', transition: 'var(--transition)',
                                    fontFamily: "'Plus Jakarta Sans',sans-serif"
                                }}
                                className="action-btn-hover"
                                onClick={() => { onClose(); if (onEdit) onEdit(staf); }}
                            >
                                <i className="bi bi-pencil-fill"></i>Edit Data Staf
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </>
    );
}
