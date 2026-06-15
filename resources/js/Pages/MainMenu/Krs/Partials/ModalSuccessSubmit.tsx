import React from 'react';

interface ModalSuccessSubmitProps {
    isOpen: boolean;
    onClose: () => void;
    courseCount: number;
    sksCount: number;
}

export default function ModalSuccessSubmit({ isOpen, onClose, courseCount, sksCount }: ModalSuccessSubmitProps) {
    if (!isOpen) return null;

    return (
        <div className="modal fade show modal-custom" style={{ display: 'block', backgroundColor: 'rgba(15, 30, 69, 0.5)' }} tabindex={-1}>
            <div className="modal-dialog modal-dialog-centered modal-sm">
                <div className="modal-content">
                    <div className="modal-body" style={{ textAlign: 'center', padding: '32px 24px' }}>
                        <div style={{ width: '68px', height: '68px', background: 'var(--green-light)', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', color: 'var(--green)', margin: '0 auto 16px', animation: 'popIn .4s cubic-bezier(.34,1.56,.64,1)' }}>
                            <i className="bi bi-check-circle-fill"></i>
                        </div>
                        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '6px' }}>
                            KRS Berhasil Diajukan!
                        </div>
                        <div style={{ fontSize: '.8rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: '16px' }}>
                            KRS Anda telah dikirim ke Dosen Wali <strong>Dr. Rina W.</strong> untuk ditinjau. Anda akan mendapat notifikasi setelah diproses.
                        </div>
                        <div style={{ background: 'var(--soft-bg)', borderRadius: '10px', padding: '12px', marginBottom: '16px', textAlign: 'left' }}>
                            <div style={{ fontSize: '.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Ringkasan KRS</div>
                            <div style={{ fontSize: '.82rem', fontWeight: 700, color: 'var(--text-dark)' }}>
                                {courseCount} Mata Kuliah · {sksCount} SKS
                            </div>
                        </div>
                        <button className="btn-add" style={{ width: '100%' }} onClick={onClose}>
                            <i className="bi bi-check-lg"></i> Selesai
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
