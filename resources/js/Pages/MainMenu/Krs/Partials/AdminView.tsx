import React, { useState, useMemo, useEffect } from 'react';

interface SubmissionItem {
    id: string | number;
    nim: string;
    nama: string;
    initials: string;
    foto_url?: string;
    prodi: string;
    fakultas: string;
    angkatan: string | number;
    statusAkademik: string;
    semester: string;
    mk: string[];
    sks: number;
    ipk: string | number;
    sksLulus: number;
    status: string;
    tgl: string;
    dosenWali: string;
    catatan?: string;
}

interface AdminViewProps {
    submissions: SubmissionItem[];
    avColors: string[];
    onViewDetail: (submission: SubmissionItem) => void;
    onApprove: (id: string | number) => void;
    onReject: (id: string | number) => void;
    onBulkApproveClick: () => void;
    processingId?: string | number | null;
}

const statusMeta: Record<string, { label: string; cls: string; icon: string; cardCls: string }> = {
    pending: { label: 'Menunggu', cls: 'bp-amber', icon: 'bi-hourglass-split', cardCls: 'ac-pending' },
    approved: { label: 'Disetujui', cls: 'bp-green', icon: 'bi-check-circle-fill', cardCls: 'ac-approved' },
    rejected: { label: 'Ditolak', cls: 'bp-rose', icon: 'bi-x-circle-fill', cardCls: 'ac-rejected' },
    revision: { label: 'Perlu Revisi', cls: 'bp-purple', icon: 'bi-arrow-counterclockwise', cardCls: 'ac-pending' },
};

export default function AdminView({
    submissions,
    avColors,
    onViewDetail,
    onApprove,
    onReject,
    onBulkApproveClick,
    processingId
}: AdminViewProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [fakultasFilter, setFakultasFilter] = useState('');
    const [prodiFilter, setProdiFilter] = useState('');
    const [semesterFilter, setSemesterFilter] = useState('');
    const [currentTab, setCurrentTab] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'revision'>('all');
    const [visibleLimit, setVisibleLimit] = useState(6);

    // Dynamic filter lists from submissions data
    const uniqueFakultas = useMemo(() => {
        const list = submissions.map(item => item.fakultas).filter(Boolean);
        return Array.from(new Set(list)).sort();
    }, [submissions]);

    const uniqueProdi = useMemo(() => {
        const list = submissions.map(item => item.prodi).filter(Boolean);
        return Array.from(new Set(list)).sort();
    }, [submissions]);

    // Reset limit when filters change
    useEffect(() => {
        setVisibleLimit(6);
    }, [searchQuery, fakultasFilter, prodiFilter, semesterFilter, currentTab]);

    // Filtered data
    const filteredSubmissions = useMemo(() => {
        return submissions.filter(item => {
            const matchesSearch = searchQuery === '' || 
                item.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
                item.nim.includes(searchQuery);

            const matchesFakultas = fakultasFilter === '' || item.fakultas === fakultasFilter;
            const matchesProdi = prodiFilter === '' || item.prodi === prodiFilter;
            
            const convertedSemester = semesterFilter.replace('Semester ', 'Sem ');
            const matchesSemester = semesterFilter === '' || item.semester === convertedSemester;

            const matchesTab = currentTab === 'all' || item.status === currentTab;

            return matchesSearch && matchesFakultas && matchesProdi && matchesSemester && matchesTab;
        });
    }, [submissions, searchQuery, fakultasFilter, prodiFilter, semesterFilter, currentTab]);

    // Tab Counts (dynamically calculated from current filters, except status)
    const tabCounts = useMemo(() => {
        const counts = { all: 0, pending: 0, approved: 0, rejected: 0, revision: 0 };
        submissions.forEach(item => {
            const matchesSearch = searchQuery === '' || 
                item.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
                item.nim.includes(searchQuery);
            const matchesFakultas = fakultasFilter === '' || item.fakultas === fakultasFilter;
            const matchesProdi = prodiFilter === '' || item.prodi === prodiFilter;
            const convertedSemester = semesterFilter.replace('Semester ', 'Sem ');
            const matchesSemester = semesterFilter === '' || item.semester === convertedSemester;

            if (matchesSearch && matchesFakultas && matchesProdi && matchesSemester) {
                counts.all++;
                if (item.status === 'pending') counts.pending++;
                if (item.status === 'approved') counts.approved++;
                if (item.status === 'rejected') counts.rejected++;
                if (item.status === 'revision') counts.revision++;
            }
        });
        return counts;
    }, [submissions, searchQuery, fakultasFilter, prodiFilter, semesterFilter]);

    return (
        <div id="adminView">
            {/* Filter bar */}
            <div className="filter-bar" data-aos="fade-up" data-aos-duration="400">
                <div className="fi-wrap">
                    <i className="bi bi-search fi-icon"></i>
                    <input
                        className="fi-input"
                        type="text"
                        placeholder="Cari NIM, nama mahasiswa..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>
                <select
                    className="fsel"
                    value={fakultasFilter}
                    onChange={e => setFakultasFilter(e.target.value)}
                >
                    <option value="">Semua Fakultas</option>
                    {uniqueFakultas.map(f => (
                        <option key={f} value={f}>{f}</option>
                    ))}
                </select>
                <select
                    className="fsel"
                    value={prodiFilter}
                    onChange={e => setProdiFilter(e.target.value)}
                >
                    <option value="">Semua Prodi</option>
                    {uniqueProdi.map(p => (
                        <option key={p} value={p}>{p}</option>
                    ))}
                </select>
                <select
                    className="fsel"
                    value={semesterFilter}
                    onChange={e => setSemesterFilter(e.target.value)}
                >
                    <option value="">Semua Semester</option>
                    <option>Semester 1</option>
                    <option>Semester 3</option>
                    <option>Semester 5</option>
                    <option>Semester 7</option>
                </select>
                <button className="btn-add" onClick={onBulkApproveClick}>
                    <i className="bi bi-check-all"></i> Approve Semua
                </button>
                <button className="btn-outline">
                    <i className="bi bi-download"></i> Export Rekap
                </button>
            </div>

            {/* KRS Status Tabs */}
            <div className="krs-tabs">
                <button
                    className={`krs-tab ${currentTab === 'all' ? 'active' : ''}`}
                    onClick={() => setCurrentTab('all')}
                >
                    <i className="bi bi-grid-3x3-gap-fill"></i>Semua{' '}
                    <span className="tab-count">{tabCounts.all}</span>
                </button>
                <button
                    className={`krs-tab ${currentTab === 'pending' ? 'active' : ''}`}
                    onClick={() => setCurrentTab('pending')}
                >
                    <i className="bi bi-hourglass-split"></i>Menunggu{' '}
                    <span className="tab-count">{tabCounts.pending}</span>
                </button>
                <button
                    className={`krs-tab ${currentTab === 'approved' ? 'active' : ''}`}
                    onClick={() => setCurrentTab('approved')}
                >
                    <i className="bi bi-check-circle-fill"></i>Disetujui{' '}
                    <span className="tab-count">{tabCounts.approved}</span>
                </button>
                <button
                    className={`krs-tab ${currentTab === 'rejected' ? 'active' : ''}`}
                    onClick={() => setCurrentTab('rejected')}
                >
                    <i className="bi bi-x-circle-fill"></i>Ditolak{' '}
                    <span className="tab-count">{tabCounts.rejected}</span>
                </button>
                <button
                    className={`krs-tab ${currentTab === 'revision' ? 'active' : ''}`}
                    onClick={() => setCurrentTab('revision')}
                >
                    <i className="bi bi-arrow-counterclockwise"></i>Revisi{' '}
                    <span className="tab-count">{tabCounts.revision}</span>
                </button>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3" id="approvalGrid">
                {filteredSubmissions.length === 0 ? (
                    <div className="col-span-full text-center py-5">
                        <div style={{ color: 'var(--text-muted)' }}>
                            <i className="bi bi-journal-x" style={{ fontSize: '3rem', opacity: 0.3, display: 'block', marginBottom: '1rem' }}></i>
                            Tidak ada pengajuan KRS ditemukan
                        </div>
                    </div>
                ) : (
                    filteredSubmissions.slice(0, visibleLimit).map((item, index) => {
                        const sm = statusMeta[item.status] || statusMeta.pending;
                        const isPending = item.status === 'pending';
                        const cardBg = avColors[
                            typeof item.id === 'number' 
                                ? item.id % avColors.length 
                                : item.id.charCodeAt(0) % avColors.length
                        ];

                        return (
                            <div key={item.id} className={`approval-card ${sm.cardCls}`} data-aos="fade-up" data-aos-delay={(index % 3) * 60}>
                                <div className="ac-header">
                                    <div className="ac-avatar" style={{ background: item.foto_url ? 'transparent' : cardBg, overflow: 'hidden' }}>
                                        {item.foto_url ? (
                                            <img src={item.foto_url} alt={item.nama} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            item.initials
                                        )}
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div className="ac-name">{item.nama}</div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                                            <span className="ac-nim">{item.nim}</span>
                                            <span className={`bp ${sm.cls}`}>
                                                <i className={`bi ${sm.icon} me-1`}></i>
                                                {sm.label}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ fontSize: '.72rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                                    <i className="bi bi-building me-1"></i>
                                    {item.prodi} · {item.semester}
                                </div>
                                <div className="ac-info">
                                    <div className="ac-info-item">
                                        <span className="ac-info-num" style={{ color: 'var(--primary)' }}>{item.sks}</span>
                                        <span className="ac-info-lbl">SKS</span>
                                    </div>
                                    <div className="ac-info-item">
                                        <span className="ac-info-num" style={{ color: 'var(--teal)' }}>{item.mk.length}</span>
                                        <span className="ac-info-lbl">Mata Kuliah</span>
                                    </div>
                                    <div className="ac-info-item">
                                        <span className="ac-info-num" style={{ color: 'var(--purple)' }}>{item.dosenWali.split('.')[0]}.</span>
                                        <span className="ac-info-lbl">Dosen Wali</span>
                                    </div>
                                </div>
                                <div className="ac-mk-list">
                                    {item.mk.slice(0, 3).map((m, mIdx) => (
                                        <span key={mIdx} className="ac-mk-chip">{m}</span>
                                    ))}
                                    {item.mk.length > 3 && (
                                        <span className="ac-mk-chip" style={{ background: 'var(--soft-bg)', color: 'var(--text-muted)' }}>
                                            +{item.mk.length - 3} lagi
                                        </span>
                                    )}
                                </div>
                                {item.catatan && (
                                    <div style={{ background: 'rgba(245,158,11,.08)', border: '1px solid rgba(245,158,11,.2)', borderRadius: '8px', padding: '8px 10px', fontSize: '.72rem', color: '#92400e', marginBottom: '8px' }}>
                                        <i className="bi bi-chat-left-text me-1"></i>
                                        {item.catatan}
                                    </div>
                                )}
                                <div className="ac-footer">
                                    <div className="ac-date">
                                        <i className="bi bi-clock me-1"></i>
                                        {item.tgl}
                                    </div>
                                    <div className="ac-actions">
                                        <button className="btn-detail" style={{ flex: 1 }} onClick={() => onViewDetail(item)}>
                                            <i className="bi bi-eye"></i> Detail
                                        </button>
                                        {isPending && (
                                            <>
                                                <button 
                                                    className="btn-reject" 
                                                    onClick={() => onReject(item.id)}
                                                    disabled={processingId === item.id}
                                                >
                                                    <i className="bi bi-x-lg"></i>
                                                </button>
                                                <button 
                                                    className="btn-approve" 
                                                    onClick={() => onApprove(item.id)}
                                                    disabled={processingId === item.id}
                                                    style={{ flex: 2 }}
                                                >
                                                    {processingId === item.id ? (
                                                        <>
                                                            <span className="animate-spin inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full me-1"></span>
                                                            Sedang Proses...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="bi bi-check-lg"></i> Setujui
                                                        </>
                                                    )}
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Load more */}
            {filteredSubmissions.length > visibleLimit && (
                <div style={{ textAlign: 'center', padding: '24px 0' }} data-aos="fade-up">
                    <button className="btn-outline cursor-pointer" onClick={() => setVisibleLimit(prev => prev + 6)}>
                        <i className="bi bi-arrow-clockwise"></i> Muat Lebih Banyak
                    </button>
                </div>
            )}
        </div>
    );
}
