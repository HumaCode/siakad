import React, { useState, useEffect } from 'react';
import Modal from '@/Components/Modal';

interface SubmissionItem {
    id: number;
    nim: string;
    nama: string;
    initials: string;
    prodi: string;
    semester: string;
    mk: string[];
    sks: number;
    status: string;
    tgl: string;
    dosenWali: string;
    catatan?: string;
}

interface ModalApprovalDetailProps {
    isOpen: boolean;
    onClose: () => void;
    submission: SubmissionItem | null;
    avColors: string[];
    onApprove: (id: number, catatan?: string) => void;
    onReject: (id: number, catatan?: string) => void;
    onRequestRevision: (id: number, catatan?: string) => void;
}

export default function ModalApprovalDetail({
    isOpen,
    onClose,
    submission,
    avColors,
    onApprove,
    onReject,
    onRequestRevision
}: ModalApprovalDetailProps) {
    const [catatanDosen, setCatatanDosen] = useState('');
    const [errorCatatan, setErrorCatatan] = useState('');

    useEffect(() => {
        if (isOpen) {
            setCatatanDosen('');
            setErrorCatatan('');
        }
    }, [isOpen, submission]);

    if (!isOpen || !submission) return null;

    const bgAvatar = avColors[submission.id % avColors.length];

    const statusBadge = (status: string) => {
        switch (status) {
            case 'approved':
                return <span className="bp bp-green"><i className="bi bi-check-circle-fill me-1"></i>Disetujui</span>;
            case 'rejected':
                return <span className="bp bp-rose"><i className="bi bi-x-circle-fill me-1"></i>Ditolak</span>;
            case 'revision':
                return <span className="bp bp-purple"><i className="bi bi-arrow-counterclockwise me-1"></i>Perlu Revisi</span>;
            default:
                return <span className="bp bp-amber"><i className="bi bi-hourglass-split me-1"></i>Menunggu</span>;
        }
    };

    return (
        <Modal show={isOpen} onClose={onClose} maxWidth="3xl">
            <div className="modal-custom">
                <div className="modal-content">
                    <div className="modal-header">
                        <div>
                            <h5 className="modal-title">Detail KRS Mahasiswa</h5>
                            <div style={{ fontSize: '.72rem', color: 'var(--text-muted)' }}>Review dan berikan keputusan untuk pengajuan KRS ini</div>
                        </div>
                        <button type="button" className="btn-close text-slate-400 hover:text-slate-600 transition" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                            <div style={{ width: '46px', height: '46px', borderRadius: '13px', background: bgAvatar, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.85rem', fontWeight: 800, color: '#fff' }}>
                                {submission.initials}
                            </div>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: '.9rem', color: 'var(--text-dark)' }}>{submission.nama}</div>
                                <div style={{ fontSize: '.72rem', color: 'var(--text-muted)' }}>
                                    {submission.nim} · {submission.prodi} · {submission.semester}
                                </div>
                            </div>
                            <div className="ms-auto">
                                {statusBadge(submission.status)}
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '16px' }}>
                            <div style={{ textAlign: 'center', background: 'var(--soft-bg)', borderRadius: '10px', padding: '10px' }}>
                                <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)', display: 'block' }}>
                                    {submission.sks}
                                </span>
                                <span style={{ fontSize: '.62rem', color: 'var(--text-muted)' }}>Total SKS</span>
                            </div>
                            <div style={{ textAlign: 'center', background: 'var(--soft-bg)', borderRadius: '10px', padding: '10px' }}>
                                <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.1rem', fontWeight: 800, color: 'var(--teal)', display: 'block' }}>
                                    {submission.mk.length}
                                </span>
                                <span style={{ fontSize: '.62rem', color: 'var(--text-muted)' }}>Mata Kuliah</span>
                            </div>
                            <div style={{ textAlign: 'center', background: 'var(--soft-bg)', borderRadius: '10px', padding: '10px' }}>
                                <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.1rem', fontWeight: 800, color: 'var(--green)', display: 'block' }}>
                                    3.52
                                </span>
                                <span style={{ fontSize: '.62rem', color: 'var(--text-muted)' }}>IPK</span>
                            </div>
                            <div style={{ textAlign: 'center', background: 'var(--soft-bg)', borderRadius: '10px', padding: '10px' }}>
                                <span style={{ fontFamily: "'Poppins', sans-serif", fontSize: '1.1rem', fontWeight: 800, color: 'var(--purple)', display: 'block' }}>
                                    86
                                </span>
                                <span style={{ fontSize: '.62rem', color: 'var(--text-muted)' }}>SKS Lulus</span>
                            </div>
                        </div>

                        <div style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--text-dark)', marginBottom: '8px' }}>Daftar Mata Kuliah:</div>
                        <div style={{ maxHeight: '250px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '10px' }}>
                            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: '.8rem' }}>
                                <thead>
                                    <tr style={{ background: 'var(--soft-bg)', position: 'sticky', top: 0, zIndex: 1 }}>
                                        {['No', 'Mata Kuliah', 'SKS', 'Jadwal', 'Status'].map(h => (
                                            <th key={h} style={{ padding: '8px 10px', fontWeight: 700, borderBottom: '2px solid var(--border)' }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {submission.mk.map((m, i) => (
                                        <tr key={i}>
                                            <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(26,86,219,.05)' }}>{i + 1}</td>
                                            <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(26,86,219,.05)', fontWeight: 600 }}>{m}</td>
                                            <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(26,86,219,.05)' }}>3 SKS</td>
                                            <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(26,86,219,.05)', fontSize: '.68rem', color: 'var(--text-muted)' }}>Senin, 07.00</td>
                                            <td style={{ padding: '8px 10px', borderBottom: '1px solid rgba(26,86,219,.05)' }}>
                                                <span className="bp bp-green" style={{ fontSize: '.62rem' }}>OK</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {submission.catatan && (
                            <div style={{ marginTop: '14px', background: 'var(--accent-light)', borderRadius: '10px', padding: '12px 14px' }}>
                                <div style={{ fontSize: '.72rem', fontWeight: 700, color: '#b45309', marginBottom: '3px' }}>
                                    <i className="bi bi-chat-left-text-fill me-1"></i>Catatan Mahasiswa
                                </div>
                                <div style={{ fontSize: '.78rem', color: '#92400e' }}>{submission.catatan}</div>
                            </div>
                        )}

                        <div style={{ marginTop: '12px' }}>
                            <label style={{ fontSize: '.78rem', fontWeight: 700, color: 'var(--text-dark)', display: 'block', marginBottom: '5px' }}>
                                Catatan untuk Mahasiswa (Wajib untuk Revisi/Tolak):
                            </label>
                            {errorCatatan && (
                                <p className="text-rose-500 text-xs mb-2 font-medium">
                                    <i className="bi bi-exclamation-circle me-1"></i>{errorCatatan}
                                </p>
                            )}
                            <textarea
                                className={`form-ctrl ${errorCatatan ? 'border-rose-500 bg-rose-50/10' : ''}`}
                                rows={2}
                                placeholder="Tulis catatan atau alasan keputusan Anda..."
                                value={catatanDosen}
                                onChange={e => {
                                    setCatatanDosen(e.target.value);
                                    if (e.target.value.trim()) setErrorCatatan('');
                                }}
                            />
                        </div>
                    </div>
                    <div className="modal-footer flex items-center justify-between p-4 border-t border-slate-100">
                        <button
                            className="btn-reject"
                            onClick={() => {
                                if (!catatanDosen.trim()) {
                                    setErrorCatatan('Catatan penolakan wajib diisi agar mahasiswa mengetahui alasannya.');
                                    return;
                                }
                                onReject(submission.id, catatanDosen);
                            }}
                        >
                            <i className="bi bi-x-circle-fill"></i> Tolak KRS
                        </button>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                className="btn-detail"
                                onClick={() => {
                                    if (!catatanDosen.trim()) {
                                        setErrorCatatan('Catatan revisi wajib diisi agar mahasiswa mengetahui bagian yang perlu diperbaiki.');
                                        return;
                                    }
                                    onRequestRevision(submission.id, catatanDosen);
                                }}
                            >
                                <i className="bi bi-arrow-counterclockwise"></i> Minta Revisi
                            </button>
                            <button className="btn-approve" onClick={() => onApprove(submission.id, catatanDosen)}>
                                <i className="bi bi-check-circle-fill"></i> Setujui KRS
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
