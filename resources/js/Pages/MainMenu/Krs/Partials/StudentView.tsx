import React, { useState, useMemo, useEffect } from 'react';

interface CourseItem {
    kode: string;
    nama: string;
    sks: number;
    jenis: string;
    dosen: string;
    jadwal: string;
    hari: string;
    time: string;
    ruang: string;
    slot: string;
    warna: string;
    status: string;
}

interface StudentViewProps {
    catalog: CourseItem[];
    onSubmitKrs: (selectedCount: number, sksCount: number, selectedCourseCodes: string[], studentNotes: string) => void;
    showToast: (msg: string, type?: 'success' | 'error') => void;
    submission: {
        id: string | number;
        nim: string;
        nama: string;
        initials: string;
        foto_url?: string;
        prodi: string;
        semester: string;
        status: string;
        mk: string[];
        catatan?: string;
    } | null;
}

const MAX_SKS = 24;

export default function StudentView({ catalog, onSubmitKrs, showToast, submission }: StudentViewProps) {
    const [selectedMKs, setSelectedMKs] = useState<CourseItem[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('Semua Jenis');
    const [semesterFilter, setSemesterFilter] = useState('Semester 5');
    const [conflictAlert, setConflictAlert] = useState<string | null>(null);
    const [notes, setNotes] = useState('');

    const isReadOnly = useMemo(() => {
        return !!submission && (submission.status === 'pending' || submission.status === 'approved');
    }, [submission]);

    // Pre-populate selected courses based on submission
    useEffect(() => {
        if (submission && submission.mk) {
            const preselected = catalog.filter(c => 
                submission.mk.some(name => 
                    c.nama.toLowerCase().includes(name.toLowerCase().substring(0, 8)) ||
                    name.toLowerCase().includes(c.nama.toLowerCase().substring(0, 8))
                )
            );
            setSelectedMKs(preselected);
        } else {
            setSelectedMKs([]);
        }
    }, [submission, catalog]);

    // SKS calculation
    const totalSKS = useMemo(() => {
        return selectedMKs.reduce((sum, item) => sum + item.sks, 0);
    }, [selectedMKs]);

    // Check conflict helper
    const getConflictCourse = (course: CourseItem) => {
        return selectedMKs.find(s => s.hari === course.hari && s.time === course.time && s.kode !== course.kode);
    };

    // Toggle MK selection
    const handleToggleMK = (course: CourseItem) => {
        if (isReadOnly) {
            showToast('KRS yang sedang ditinjau atau sudah disetujui tidak dapat diubah!', 'error');
            return;
        }
        const index = selectedMKs.findIndex(s => s.kode === course.kode);
        if (index >= 0) {
            // Remove
            setSelectedMKs(selectedMKs.filter(s => s.kode !== course.kode));
        } else {
            // Add: validation
            if (totalSKS + course.sks > MAX_SKS) {
                showToast(`Batas maksimum ${MAX_SKS} SKS sudah tercapai!`, 'error');
                return;
            }
            const conflictCourse = getConflictCourse(course);
            if (conflictCourse) {
                const alertMsg = `${course.nama} bentrok jadwal dengan ${conflictCourse.nama} (${course.jadwal}). Salah satu tidak dapat dipilih bersamaan.`;
                setConflictAlert(alertMsg);
                setTimeout(() => setConflictAlert(null), 5000);
                return;
            }
            setSelectedMKs([...selectedMKs, course]);
        }
    };

    // Filter catalog
    const filteredCatalog = useMemo(() => {
        return catalog.filter(item => {
            const matchesSearch = searchQuery === '' || 
                item.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
                item.kode.toLowerCase().includes(searchQuery.toLowerCase());
            
            const matchesType = typeFilter === 'Semua Jenis' || item.jenis === typeFilter;
            
            // Semester filter mock check
            return matchesSearch && matchesType;
        });
    }, [catalog, searchQuery, typeFilter]);

    // SKS progress meter styling
    const pct = Math.min(100, (totalSKS / MAX_SKS) * 100);
    const sksMeterColor = totalSKS >= MAX_SKS 
        ? 'var(--rose)' 
        : totalSKS >= 20 
            ? 'var(--accent)' 
            : 'linear-gradient(90deg, var(--primary), var(--primary-mid))';

    const sksNumColor = totalSKS >= MAX_SKS 
        ? 'var(--rose)' 
        : totalSKS >= 20 
            ? '#b45309' 
            : 'var(--primary)';

    return (
        <div id="studentView">
            {/* Student header info */}
            <div className="krs-student-header" data-aos="fade-down">
                <div className="ksh-avatar" style={{ background: submission?.foto_url ? 'transparent' : 'var(--primary)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {submission?.foto_url ? (
                        <img src={submission.foto_url} alt={submission?.nama || 'Avatar'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                        submission?.initials || 'BS'
                    )}
                </div>
                <div className="ksh-info">
                    <div className="ksh-name">{submission?.nama || 'Budi Santoso'}</div>
                    <div className="ksh-meta">NIM: {submission?.nim || '22101001'} · {submission?.prodi || 'Teknik Informatika'} · Angkatan 2022 · {submission?.semester || 'Semester 5'}</div>
                    <div style={{ marginTop: '5px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <span className="bp bp-green"><i className="bi bi-check-circle-fill me-1"></i>Status: Aktif</span>
                        <span className="bp bp-amber"><i className="bi bi-wallet2 me-1"></i>SPP: Lunas</span>
                        <span className="bp bp-blue"><i className="bi bi-person-badge-fill me-1"></i>Dosen Wali: Dr. Rina W.</span>
                        {(() => {
                            if (!submission) return <span className="bp bp-gray"><i className="bi bi-pencil-square me-1"></i>KRS: Draft</span>;
                            switch (submission.status) {
                                case 'approved':
                                    return <span className="bp bp-green"><i className="bi bi-check-circle-fill me-1"></i>KRS: Disetujui</span>;
                                case 'rejected':
                                    return <span className="bp bp-rose"><i className="bi bi-x-circle-fill me-1"></i>KRS: Ditolak</span>;
                                case 'revision':
                                    return <span className="bp bp-purple"><i className="bi bi-arrow-counterclockwise me-1"></i>KRS: Perlu Revisi</span>;
                                default:
                                    return <span className="bp bp-amber"><i className="bi bi-hourglass-split me-1"></i>KRS: Menunggu Approval</span>;
                            }
                        })()}
                    </div>
                </div>
                <div className="ksh-stats">
                    <div className="ksh-stat">
                        <span className="ksh-stat-num" style={{ color: 'var(--primary)' }}>86</span>
                        <span className="ksh-stat-lbl">SKS Lulus</span>
                    </div>
                    <div className="ksh-stat">
                        <span className="ksh-stat-num" style={{ color: 'var(--teal)' }}>3.52</span>
                        <span className="ksh-stat-lbl">IPK</span>
                    </div>
                    <div className="ksh-stat">
                        <span className="ksh-stat-num" style={{ color: 'var(--green)' }}>24</span>
                        <span className="ksh-stat-lbl">SKS Maks</span>
                    </div>
                    <div className="ksh-stat">
                        <span className="ksh-stat-num" style={{ color: 'var(--accent)' }}>9</span>
                        <span className="ksh-stat-lbl">MK Tersedia</span>
                    </div>
                </div>
            </div>

            {/* Warning / Notes alerts for revision or rejection */}
            {submission && submission.status === 'revision' && (
                <div className="mb-4 p-4 rounded-xl border border-purple-200 bg-purple-50/70 text-purple-900 flex items-start gap-3" data-aos="fade-down">
                    <i className="bi bi-exclamation-triangle-fill text-purple-600 text-lg mt-0.5 animate-bounce"></i>
                    <div>
                        <h6 className="font-bold text-sm text-purple-900">Perlu Revisi KRS</h6>
                        <p className="text-xs text-purple-800 mt-1">
                            Dosen Wali meminta Anda melakukan revisi pengisian KRS. Silakan sesuaikan pilihan mata kuliah Anda kembali.
                        </p>
                        {submission.catatan && (
                            <div className="mt-2 p-2.5 bg-white/60 rounded-lg text-xs font-semibold text-purple-900 border border-purple-100">
                                <span className="font-bold text-purple-950 block mb-1">Catatan/Alasan Revisi dari Dosen Wali:</span>
                                "{submission.catatan}"
                            </div>
                        )}
                    </div>
                </div>
            )}

            {submission && submission.status === 'rejected' && (
                <div className="mb-4 p-4 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-900 flex items-start gap-3" data-aos="fade-down">
                    <i className="bi bi-x-circle-fill text-rose-600 text-lg mt-0.5"></i>
                    <div>
                        <h6 className="font-bold text-sm text-rose-900">KRS Ditolak</h6>
                        <p className="text-xs text-rose-800 mt-1">
                            Pengajuan KRS Anda ditolak oleh Dosen Wali. Silakan isi ulang KRS sesuai ketentuan.
                        </p>
                        {submission.catatan && (
                            <div className="mt-2 p-2.5 bg-white/60 rounded-lg text-xs font-semibold text-rose-900 border border-rose-100">
                                <span className="font-bold text-rose-950 block mb-1">Catatan/Alasan Penolakan dari Dosen Wali:</span>
                                "{submission.catatan}"
                            </div>
                        )}
                    </div>
                </div>
            )}

            {submission && submission.status === 'approved' && (
                <div className="mb-4 p-4 rounded-xl border border-emerald-200 bg-emerald-50/70 text-emerald-950 flex items-start gap-3" data-aos="fade-down">
                    <i className="bi bi-check-circle-fill text-emerald-600 text-lg mt-0.5"></i>
                    <div>
                        <h6 className="font-bold text-sm text-emerald-900">KRS Disetujui</h6>
                        <p className="text-xs text-emerald-800 mt-1">
                            Pengajuan KRS Anda telah disetujui oleh Dosen Wali. Anda dapat mencetak KSM Anda sekarang.
                        </p>
                        {submission.catatan && (
                            <div className="mt-2 p-2.5 bg-white/60 rounded-lg text-xs font-semibold text-emerald-900 border border-emerald-100">
                                <span className="font-bold text-emerald-950 block mb-1">Catatan dari Dosen Wali:</span>
                                "{submission.catatan}"
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left: MK Catalog */}
                <div className="lg:col-span-8">
                    {/* SKS Meter */}
                    <div className="sks-meter" data-aos="fade-right">
                        <div className="sks-meter-header">
                            <div className="sks-meter-title">
                                <i className="bi bi-speedometer2 me-2 text-primary"></i>Meter SKS
                            </div>
                            <div>
                                <span className="sks-meter-num" style={{ color: sksNumColor }}>{totalSKS}</span>
                                <span className="sks-meter-max"> / {MAX_SKS} SKS maksimum</span>
                            </div>
                        </div>
                        <div className="sks-bar-track">
                            <div
                                className="sks-bar-fill"
                                style={{ width: `${pct}%`, background: sksMeterColor }}
                            ></div>
                        </div>
                        <div className="sks-segments">
                            <div className="sks-seg">
                                <div className="sks-seg-dot" style={{ background: 'var(--primary)' }}></div>
                                Dipilih: <strong>{totalSKS} SKS</strong>
                            </div>
                            <div className="sks-seg">
                                <div className="sks-seg-dot" style={{ background: 'var(--green)' }}></div>
                                Tersisa: <strong>{MAX_SKS - totalSKS} SKS</strong>
                            </div>
                            <div className="sks-seg">
                                <div className="sks-seg-dot" style={{ background: 'var(--accent)' }}></div>
                                Maks IPK ≥3.0: 24 SKS
                            </div>
                        </div>
                    </div>

                    {/* Conflict Alert */}
                    {conflictAlert && (
                        <div className="conflict-alert" id="conflictAlert">
                            <i className="bi bi-exclamation-triangle-fill conflict-icon"></i>
                            <div className="conflict-text">{conflictAlert}</div>
                        </div>
                    )}

                    {/* Filter catalog */}
                    <div className="filter-bar" style={{ marginBottom: '14px' }} data-aos="fade-up">
                        <div className="fi-wrap">
                            <i className="bi bi-search fi-icon"></i>
                            <input
                                className="fi-input"
                                type="text"
                                placeholder="Cari mata kuliah..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <select
                            className="fsel"
                            value={typeFilter}
                            onChange={e => setTypeFilter(e.target.value)}
                        >
                            <option>Semua Jenis</option>
                            <option>Wajib</option>
                            <option>Pilihan</option>
                            <option>Praktikum</option>
                        </select>
                        <select
                            className="fsel"
                            value={semesterFilter}
                            onChange={e => setSemesterFilter(e.target.value)}
                        >
                            <option>Semester 5</option>
                            <option>Semester 6</option>
                            <option>Lintas Semester</option>
                        </select>
                        <span style={{ fontSize: '.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                            Klik kartu untuk memilih MK
                        </span>
                    </div>

                    {/* MK Catalog Grid */}
                    <div className="mk-catalog-grid" id="mkCatalogGrid" data-aos="fade-up" data-aos-duration="500">
                        {filteredCatalog.map(mk => {
                            const isSelected = selectedMKs.some(s => s.kode === mk.kode);
                            const hasConflict = getConflictCourse(mk) && !isSelected;

                            return (
                                <div
                                    key={mk.kode}
                                    className={`mk-card ${isSelected ? 'selected' : ''} ${hasConflict ? 'conflict' : ''} ${isReadOnly ? 'opacity-75 cursor-not-allowed' : ''}`}
                                    onClick={() => handleToggleMK(mk)}
                                >
                                    <span className="mk-code">{mk.kode}</span>
                                    <div className="mk-name">{mk.nama}</div>
                                    <div className="mk-meta">
                                        <i className="bi bi-person-fill me-1"></i>
                                        {mk.dosen}
                                    </div>
                                    <div className="mk-tags">
                                        <span className="mk-sks">{mk.sks} SKS</span>
                                        <span
                                            className="mk-type"
                                            style={{
                                                background: mk.jenis === 'Wajib' ? 'var(--primary-light)' : 'var(--teal-light)',
                                                color: mk.jenis === 'Wajib' ? 'var(--primary)' : 'var(--teal)',
                                            }}
                                        >
                                            {mk.jenis}
                                        </span>
                                        <span className="mk-schedule-badge">
                                            <i className="bi bi-clock me-1"></i>
                                            {mk.jadwal}
                                        </span>
                                        <span className="mk-slot" style={{ color: 'var(--text-muted)', fontSize: '.6rem' }}>
                                            Ruang: {mk.ruang}
                                        </span>
                                    </div>
                                    {hasConflict && (
                                        <div style={{ fontSize: '.64rem', color: 'var(--rose)', marginTop: '5px', fontWeight: 600 }}>
                                            <i className="bi bi-exclamation-triangle-fill me-1"></i>
                                            Konflik jadwal
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right: Selected MK + Summary */}
                <div className="lg:col-span-4">
                    {/* Selected MK Summary */}
                    <div className="card-custom mb-3" data-aos="fade-left" data-aos-delay="100">
                        <div style={{ padding: '16px 18px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                            <div style={{ fontSize: '.88rem', fontWeight: 800, color: 'var(--text-dark)' }}>
                                <i className="bi bi-journal-check text-primary me-2"></i>MK Dipilih
                            </div>
                            <span className="bp bp-blue" id="selectedCount2">{selectedMKs.length} MK</span>
                        </div>
                        <div style={{ padding: '0 18px 16px', overflowX: 'auto' }}>
                            <table className="selected-mk-table">
                                <thead>
                                    <tr>
                                        <th>Mata Kuliah</th>
                                        <th>SKS</th>
                                        <th>Jadwal</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedMKs.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '.78rem' }}>
                                                <i className="bi bi-journal-x" style={{ fontSize: '24px', display: 'block', marginBottom: '8px', opacity: 0.4 }}></i>
                                                Belum ada mata kuliah dipilih
                                            </td>
                                        </tr>
                                    ) : (
                                        selectedMKs.map(mk => (
                                            <tr key={mk.kode}>
                                                <td>
                                                    <div style={{ fontWeight: 700, fontSize: '.8rem', color: 'var(--text-dark)', marginBottom: '1px' }}>
                                                        {mk.nama}
                                                    </div>
                                                    <div style={{ fontSize: '.65rem', fontFamily: 'monospace', color: 'var(--primary)' }}>
                                                        {mk.kode}
                                                    </div>
                                                </td>
                                                <td style={{ textAlign: 'center', fontFamily: "'Poppins', sans-serif", fontWeight: 800, color: 'var(--primary)' }}>
                                                    {mk.sks}
                                                </td>
                                                <td style={{ fontSize: '.68rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                                                    {mk.jadwal}
                                                </td>
                                                <td>
                                                    <button
                                                        onClick={() => handleToggleMK(mk)}
                                                        style={{ background: 'none', border: 'none', color: 'var(--rose)', cursor: 'pointer', fontSize: '14px' }}
                                                        title="Hapus"
                                                     >
                                                        <i className="bi bi-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                    {selectedMKs.length > 0 && (
                                        <tr style={{ borderTop: '2px solid var(--border)' }}>
                                            <td style={{ fontWeight: 800, fontSize: '.8rem', padding: '10px 12px' }}>Total</td>
                                            <td style={{ textAlign: 'center', fontFamily: "'Poppins', sans-serif", fontWeight: 800, color: 'var(--primary)', padding: '10px 12px' }}>
                                                {totalSKS}
                                            </td>
                                            <td colSpan={2}></td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Weekly Schedule */}
                    <div className="card-custom mb-3" data-aos="fade-left" data-aos-delay="150">
                        <div style={{ padding: '16px 18px 0', fontSize: '.88rem', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '12px' }}>
                            <i className="bi bi-calendar3-week text-teal me-2" style={{ color: 'var(--teal)' }}></i>Jadwal Mingguan
                        </div>
                        <div style={{ padding: '0 18px 16px' }}>
                            {selectedMKs.length === 0 ? (
                                <div style={{ fontSize: '.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '16px' }}>
                                    Pilih mata kuliah untuk melihat jadwal
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {['Sen', 'Sel', 'Rab', 'Kam', 'Jum'].map(d => {
                                        const mks = selectedMKs.filter(m => m.hari === d);
                                        if (mks.length === 0) return null;

                                        return (
                                            <div key={d} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ width: '32px', fontSize: '.68rem', fontWeight: 700, color: 'var(--text-muted)', flexShrink: 0 }}>
                                                    {d}
                                                </div>
                                                {mks.map(m => (
                                                    <div key={m.kode} style={{ flex: 1, background: m.warna, borderRadius: '7px', padding: '5px 8px' }}>
                                                        <div style={{ fontSize: '.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.9)', lineHeight: 1.2 }}>
                                                            {m.nama.length > 20 ? `${m.nama.slice(0, 20)}…` : m.nama}
                                                        </div>
                                                        <div style={{ fontSize: '.58rem', color: 'rgba(255,255,255,0.7)' }}>
                                                            {m.time} · {m.ruang}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Notes for Dosen Wali */}
                    <div className="card-custom" data-aos="fade-left" data-aos-delay="200">
                        <div style={{ padding: '16px 18px 0', fontSize: '.88rem', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '10px' }}>
                            <i className="bi bi-chat-left-text-fill text-purple me-2" style={{ color: 'var(--purple)' }}></i>Catatan untuk Dosen Wali
                        </div>
                        <div style={{ padding: '0 18px 16px' }}>
                            <textarea
                                className="form-ctrl"
                                rows={3}
                                placeholder="Tulis catatan atau pertanyaan untuk dosen wali Anda (opsional)..."
                                style={{ resize: 'vertical' }}
                                value={notes}
                                onChange={e => setNotes(e.target.value)}
                                disabled={isReadOnly}
                            ></textarea>
                            <div style={{ fontSize: '.68rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                Catatan ini akan terlihat oleh dosen wali saat mereview KRS Anda.
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* STICKY FOOTER */}
            <div className="krs-sticky-footer">
                <div className="ksf-info">
                    <div style={{ fontSize: '.82rem', color: 'var(--text-muted)', marginRight: '8px' }}>Status:</div>
                    {(() => {
                        if (!submission) {
                            return (
                                <span className="bp bp-gray">
                                    <i className="bi bi-pencil-square me-1"></i>Draft - Belum Diajukan
                                </span>
                            );
                        }
                        switch (submission.status) {
                            case 'approved':
                                return (
                                    <span className="bp bp-green">
                                        <i className="bi bi-check-circle-fill me-1"></i>Disetujui
                                    </span>
                                );
                            case 'rejected':
                                return (
                                    <span className="bp bp-rose">
                                        <i className="bi bi-x-circle-fill me-1"></i>Ditolak
                                    </span>
                                );
                            case 'revision':
                                return (
                                    <span className="bp bp-purple">
                                        <i className="bi bi-arrow-counterclockwise me-1"></i>Perlu Revisi
                                    </span>
                                );
                            default:
                                return (
                                    <span className="bp bp-amber">
                                        <i className="bi bi-hourglass-split me-1"></i>Menunggu Approval
                                    </span>
                                );
                        }
                    })()}
                    <div style={{ width: '1px', height: '28px', background: 'var(--border)', margin: '0 8px' }}></div>
                    <div className="ksf-stat">
                        <span className="ksf-num">{totalSKS}</span>
                        <span className="ksf-lbl">SKS Dipilih</span>
                    </div>
                    <div className="ksf-stat">
                        <span className="ksf-num">{selectedMKs.length}</span>
                        <span className="ksf-lbl">Mata Kuliah</span>
                    </div>
                    <div className="ksf-stat">
                        <span className="ksf-num" style={{ color: 'var(--green)' }}>{MAX_SKS - totalSKS}</span>
                        <span className="ksf-lbl">SKS Sisa</span>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn-outline" onClick={() => showToast('Draft KRS tersimpan!')} disabled={isReadOnly}>
                        <i className="bi bi-save"></i> Simpan Draft
                    </button>
                    <button
                        className="btn-submit-krs"
                        id="btnSubmitKRS"
                        onClick={() => onSubmitKrs(selectedMKs.length, totalSKS, selectedMKs.map(mk => mk.kode), notes)}
                        disabled={selectedMKs.length === 0 || isReadOnly}
                    >
                        <i className="bi bi-send-fill"></i> Ajukan KRS ke Dosen Wali
                    </button>
                </div>
            </div>
        </div>
    );
}
