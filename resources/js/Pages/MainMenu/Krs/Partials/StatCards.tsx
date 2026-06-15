import React from 'react';

interface StatCardsProps {
    stats: {
        total_mhs: number;
        krs_disetujui: number;
        menunggu_approval: number;
        krs_ditolak: number;
        belum_mengisi: number;
        rata_rata_sks: number;
    };
}

export default function StatCards({ stats }: StatCardsProps) {
    const list = [
        {
            icon: 'bi-people-fill',
            num: stats.total_mhs.toLocaleString('id-ID'),
            lbl: 'Total Mahasiswa Aktif',
            badge: 'Wajib KRS',
            bg: 'var(--primary-light)',
            color: 'var(--primary)',
            delay: 0
        },
        {
            icon: 'bi-check2-circle',
            num: stats.krs_disetujui.toLocaleString('id-ID'),
            lbl: 'KRS Disetujui',
            badge: `${((stats.krs_disetujui / stats.total_mhs) * 100).toFixed(1)}%`,
            bg: 'var(--green-light)',
            color: 'var(--green)',
            delay: 70
        },
        {
            icon: 'bi-hourglass-split',
            num: stats.menunggu_approval.toLocaleString('id-ID'),
            lbl: 'Menunggu Approval',
            badge: `${((stats.menunggu_approval / stats.total_mhs) * 100).toFixed(1)}%`,
            bg: 'var(--accent-light)',
            color: '#b45309',
            delay: 140
        },
        {
            icon: 'bi-x-circle-fill',
            num: stats.krs_ditolak.toLocaleString('id-ID'),
            lbl: 'KRS Ditolak',
            badge: `${((stats.krs_ditolak / stats.total_mhs) * 100).toFixed(1)}%`,
            bg: 'var(--rose-light)',
            color: 'var(--rose)',
            delay: 210
        },
        {
            icon: 'bi-pencil-square',
            num: stats.belum_mengisi.toLocaleString('id-ID'),
            lbl: 'Belum Mengisi',
            badge: `${((stats.belum_mengisi / stats.total_mhs) * 100).toFixed(1)}%`,
            bg: '#f1f5f9',
            color: '#475569',
            delay: 280
        },
        {
            icon: 'bi-bar-chart-fill',
            num: stats.rata_rata_sks.toString(),
            lbl: 'Rata-rata SKS/Mhs',
            badge: 'Semester ini',
            bg: 'var(--teal-light)',
            color: 'var(--teal)',
            delay: 350
        }
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
            {list.map((item, idx) => (
                <div key={idx} data-aos="fade-up" data-aos-delay={item.delay}>
                    <div className="stat-mini">
                        <div className="sm-icon" style={{ background: item.bg, color: item.color }}>
                            <i className={`bi ${item.icon}`}></i>
                        </div>
                        <div className="sm-num" style={{ color: item.color }}>
                            {item.num}
                        </div>
                        <div className="sm-lbl">{item.lbl}</div>
                        <div className="sm-badge" style={{ background: item.bg, color: item.color }}>
                            {item.badge}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
