import React from 'react';

export default function PeriodNotice() {
    return (
        <div className="period-notice" data-aos="fade-up" data-aos-duration="400">
            <div className="period-icon">
                <i className="bi bi-clock-history"></i>
            </div>
            <div className="period-text">
                <div className="period-title">Periode Pengisian KRS Masih Aktif</div>
                <div className="period-desc">
                    Mahasiswa dapat mengisi dan mengubah KRS hingga <strong>10 Juni 2026 pukul 23:59 WIB</strong>. Setelah batas waktu, pengisian ditutup otomatis oleh sistem.
                </div>
            </div>
            <div className="period-countdown">
                <div className="countdown-num" id="countdownDays">5</div>
                <div className="countdown-lbl">Hari Tersisa</div>
            </div>
        </div>
    );
}
