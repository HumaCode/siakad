import React from 'react';
import Modal from '@/Components/Modal';

interface ModalSettingKRSProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
}

export default function ModalSettingKRS({ isOpen, onClose, onSave }: ModalSettingKRSProps) {
    if (!isOpen) return null;

    return (
        <Modal show={isOpen} onClose={onClose} maxWidth="3xl">
            <div className="modal-custom">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">
                            <i className="bi bi-sliders me-2 text-primary"></i>Pengaturan Periode KRS
                        </h5>
                        <button type="button" className="btn-close text-slate-400 hover:text-slate-600 transition" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">
                        <div className="row g-3">
                            <div className="col-md-6">
                                <label className="form-label-c">Tahun Akademik</label>
                                <select className="form-ctrl">
                                    <option>2025/2026 Gasal</option>
                                    <option>2025/2026 Genap</option>
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label-c">Status Periode</label>
                                <select className="form-ctrl">
                                    <option>Aktif (Buka)</option>
                                    <option>Ditutup</option>
                                    <option>Perpanjangan</option>
                                </select>
                            </div>
                            <div className="col-md-6">
                                <label className="form-label-c">Tanggal Mulai KRS</label>
                                <input className="form-ctrl" type="date" defaultValue="2026-06-01" />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label-c">Tanggal Batas KRS</label>
                                <input className="form-ctrl" type="date" defaultValue="2026-06-10" />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label-c">SKS Minimum</label>
                                <input className="form-ctrl" type="number" defaultValue={12} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label-c">SKS Maximum Default</label>
                                <input className="form-ctrl" type="number" defaultValue={24} />
                            </div>
                            <div className="col-md-4">
                                <label className="form-label-c">SKS Max IPK &lt; 2.0</label>
                                <input className="form-ctrl" type="number" defaultValue={16} />
                            </div>
                            <div className="col-12">
                                <div style={{ padding: '12px 14px', background: 'var(--accent-light)', borderRadius: '10px', fontSize: '.75rem', color: '#92400e', lineHeight: 1.5 }}>
                                    <i className="bi bi-exclamation-triangle-fill me-2"></i>Perubahan pengaturan akan berlaku segera dan memengaruhi semua mahasiswa yang sedang mengisi KRS.
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer flex items-center justify-between p-4 border-t border-slate-100">
                        <button className="btn-outline" onClick={onClose}>Batal</button>
                        <button className="btn-add" onClick={onSave}>
                            <i className="bi bi-check-lg"></i> Simpan Pengaturan
                        </button>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
