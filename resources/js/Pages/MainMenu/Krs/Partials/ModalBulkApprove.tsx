import React from 'react';
import Modal from '@/Components/Modal';

interface ModalBulkApproveProps {
    isOpen: boolean;
    onClose: () => void;
    onApproveAll: () => void;
}

export default function ModalBulkApprove({ isOpen, onClose, onApproveAll }: ModalBulkApproveProps) {
    if (!isOpen) return null;

    return (
        <Modal show={isOpen} onClose={onClose} maxWidth="xl">
            <div className="modal-custom">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Approve KRS Massal</h5>
                        <button type="button" className="btn-close text-slate-400 hover:text-slate-600 transition" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">
                        <div style={{ textAlign: 'center', padding: '12px 0 20px' }}>
                            <div style={{ width: '64px', height: '64px', background: 'var(--green-light)', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', color: 'var(--green)', margin: '0 auto 14px' }}>
                                <i className="bi bi-check2-all"></i>
                            </div>
                            <div style={{ fontSize: '.95rem', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '6px' }}>Approve KRS Massal</div>
                            <div style={{ fontSize: '.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                Tindakan ini akan menyetujui semua KRS yang statusnya <strong>Menunggu Persetujuan</strong>. Pastikan Anda sudah mereview terlebih dahulu.
                            </div>
                        </div>
                        <div className="row g-2 mb-3">
                            <div className="col-6">
                                <label className="form-label-c">Filter Prodi</label>
                                <select className="form-ctrl">
                                    <option>Semua Prodi</option>
                                    <option>Teknik Informatika</option>
                                </select>
                            </div>
                            <div className="col-6">
                                <label className="form-label-c">Filter Semester</label>
                                <select className="form-ctrl">
                                    <option>Semua Semester</option>
                                    <option>Semester 5</option>
                                </select>
                            </div>
                        </div>
                        <div style={{ background: 'var(--green-light)', borderRadius: '10px', padding: '12px 14px', display: 'flex', gap: '10px' }}>
                            <i className="bi bi-info-circle-fill" style={{ color: 'var(--green)', flexShrink: 0, marginTop: '1px' }}></i>
                            <div style={{ fontSize: '.75rem', color: '#14532d', lineHeight: 1.5 }}>
                                <strong>143 KRS</strong> akan disetujui sekaligus. Mahasiswa akan mendapatkan notifikasi email secara otomatis.
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer flex items-center justify-between p-4 border-t border-slate-100">
                        <button className="btn-outline" onClick={onClose}>Batal</button>
                        <button className="btn-approve" onClick={onApproveAll}>
                            <i className="bi bi-check2-all"></i> Approve 143 KRS Sekaligus
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
