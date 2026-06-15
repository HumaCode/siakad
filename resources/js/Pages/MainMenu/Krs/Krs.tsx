import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import '@/../css/krs.css';

// Partials
import StatCards from './Partials/StatCards';
import PeriodNotice from './Partials/PeriodNotice';
import AdminView from './Partials/AdminView';
import StudentView from './Partials/StudentView';
import ModalApprovalDetail from './Partials/ModalApprovalDetail';
import ModalBulkApprove from './Partials/ModalBulkApprove';
import ModalSettingKRS from './Partials/ModalSettingKRS';
import ModalSuccessSubmit from './Partials/ModalSuccessSubmit';

import Toast, { useToast } from '@/Components/Toast';

interface KrsProps {
    stats: {
        total_mhs: number;
        krs_disetujui: number;
        menunggu_approval: number;
        krs_ditolak: number;
        belum_mengisi: number;
        rata_rata_sks: number;
    };
    submissions: Array<{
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
    }>;
    mkCatalog: Array<{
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
    }>;
}

const avColors = [
    'linear-gradient(135deg,#1a56db,#4f83f0)',
    'linear-gradient(135deg,#0d9488,#2dd4bf)',
    'linear-gradient(135deg,#7c3aed,#a78bfa)',
    'linear-gradient(135deg,#f59e0b,#fbbf24)',
    'linear-gradient(135deg,#e11d48,#fb7185)',
    'linear-gradient(135deg,#16a34a,#4ade80)',
    'linear-gradient(135deg,#ea580c,#fb923c)',
    'linear-gradient(135deg,#4338ca,#818cf8)'
];

export default function Krs({ stats, submissions, mkCatalog }: KrsProps) {
    const { toast, triggerToast } = useToast();
    
    // Auth context roles
    const { auth } = usePage().props as any;
    const userRoles = auth?.user?.roles || [];
    const isDevOrAdmin = userRoles.includes('dev') || userRoles.includes('super_admin') || userRoles.includes('admin') || userRoles.includes('akademik');
    const isStudentOnly = userRoles.includes('mahasiswa') && !isDevOrAdmin;

    // App states
    const [activeRole, setActiveRole] = useState<'admin' | 'student'>(isStudentOnly ? 'student' : 'admin');
    const [submissionsList, setSubmissionsList] = useState(submissions);
    const [statsState, setStatsState] = useState(stats);
    const [processingId, setProcessingId] = useState<string | number | null>(null);

    // Sync state with Inertia props
    React.useEffect(() => {
        setSubmissionsList(submissions);
    }, [submissions]);

    React.useEffect(() => {
        setStatsState(stats);
    }, [stats]);

    // Modal states
    const [selectedDetailSubmission, setSelectedDetailSubmission] = useState<typeof submissions[0] | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isBulkApproveOpen, setIsBulkApproveOpen] = useState(false);
    const [isSettingOpen, setIsSettingOpen] = useState(false);
    const [isSuccessOpen, setIsSuccessOpen] = useState(false);
    const [successSummary, setSuccessSummary] = useState({ count: 0, sks: 0 });

    // Sync selectedDetailSubmission when submissions list changes
    React.useEffect(() => {
        if (selectedDetailSubmission) {
            const updated = submissionsList.find(s => s.id === selectedDetailSubmission.id);
            if (updated) {
                setSelectedDetailSubmission(updated);
            }
        }
    }, [submissionsList]);

    // Toast show wrapper
    const handleShowToast = (msg: string, type: 'success' | 'error' = 'success') => {
        triggerToast(msg, type === 'success' ? 'success' : 'danger');
    };

    // Actions
    const handleApprove = (id: string | number, catatan?: string) => {
        setProcessingId(id);
        router.post(`/krs-khs/pengajuan-krs/${id}/approve`, { catatan }, {
            onSuccess: () => {
                handleShowToast('KRS berhasil disetujui!', 'success');
                setIsDetailOpen(false);
            },
            onError: () => {
                handleShowToast('Gagal menyetujui KRS', 'error');
            },
            onFinish: () => {
                setProcessingId(null);
            }
        });
    };

    const handleReject = (id: string | number, catatan?: string) => {
        setProcessingId(id);
        router.post(`/krs-khs/pengajuan-krs/${id}/reject`, { catatan }, {
            onSuccess: () => {
                handleShowToast('KRS ditolak. Mahasiswa akan diberi notifikasi.', 'error');
                setIsDetailOpen(false);
            },
            onError: () => {
                handleShowToast('Gagal menolak KRS', 'error');
            },
            onFinish: () => {
                setProcessingId(null);
            }
        });
    };

    const handleRequestRevision = (id: string | number, catatan?: string) => {
        setProcessingId(id);
        router.post(`/krs-khs/pengajuan-krs/${id}/revision`, { catatan }, {
            onSuccess: () => {
                triggerToast('Permintaan revisi KRS telah dikirim.', 'info');
                setIsDetailOpen(false);
            },
            onError: () => {
                handleShowToast('Gagal meminta revisi KRS', 'error');
            },
            onFinish: () => {
                setProcessingId(null);
            }
        });
    };

    const handleBulkApprove = () => {
        router.post(`/krs-khs/pengajuan-krs/bulk-approve`, {}, {
            onSuccess: () => {
                handleShowToast('Semua pending KRS berhasil disetujui!', 'success');
                setIsBulkApproveOpen(false);
            },
            onError: () => {
                handleShowToast('Gagal menyetujui massal KRS', 'error');
            }
        });
    };

    const handleSaveSettings = () => {
        setIsSettingOpen(false);
        handleShowToast('Pengaturan KRS berhasil disimpan', 'success');
    };

    const handleStudentSubmitKrs = (courseCount: number, sksCount: number, selectedCourseCodes: string[], studentNotes: string) => {
        router.post(`/krs-khs/pengajuan-krs/submit`, {
            course_codes: selectedCourseCodes,
            notes: studentNotes,
        }, {
            onSuccess: () => {
                setSuccessSummary({ count: courseCount, sks: sksCount });
                setIsSuccessOpen(true);
            },
            onError: () => {
                handleShowToast('Gagal mengajukan KRS', 'error');
            }
        });
    };

    const handleViewDetail = (item: typeof submissions[0]) => {
        setSelectedDetailSubmission(item);
        setIsDetailOpen(true);
    };

    return (
        <AuthenticatedLayout>
            <Head title="Pengajuan KRS" />

            {/* Background Animations */}
            <div className="bg-anim">
                <div className="dot-grid"></div>
                <div className="bg-orb bg-orb-1"></div>
                <div className="bg-orb bg-orb-2"></div>
                <div className="bg-orb bg-orb-3"></div>
            </div>

            {/* Page Container */}
            <div className="py-6 px-4 sm:px-6 lg:px-8">
                {/* PAGE HEADER */}
                <div className="page-header" data-aos="fade-down" data-aos-duration="550">
                    <div className="ph-inner">
                        <h4><i className="bi bi-journal-check me-2"></i>Pengajuan KRS</h4>
                        <p>Kartu Rencana Studi · Semester Gasal 2025/2026 · Batas: 10 Juni 2026</p>
                    </div>
                    {isDevOrAdmin && (
                        <div className="ph-right">
                            <button className="btn-ph btn-ph-white" onClick={() => setIsBulkApproveOpen(true)}>
                                <i className="bi bi-check-all"></i> Approve Massal
                            </button>
                            <button className="btn-ph btn-ph-solid" onClick={() => setIsSettingOpen(true)}>
                                <i className="bi bi-sliders"></i> Pengaturan KRS
                            </button>
                        </div>
                    )}
                </div>

                {/* PERIOD NOTICE */}
                <PeriodNotice />

                {/* STAT CARDS */}
                {activeRole === 'admin' && <StatCards stats={statsState} />}

                {/* ROLE TOGGLE */}
                {isDevOrAdmin && (
                    <div className="role-toggle" data-aos="fade-up" data-aos-duration="400">
                        <button
                            className={`rt-btn ${activeRole === 'admin' ? 'active' : ''}`}
                            onClick={() => setActiveRole('admin')}
                        >
                            <i className="bi bi-shield-lock-fill"></i> Tampilan Admin / Dosen Wali
                        </button>
                        <button
                            className={`rt-btn ${activeRole === 'student' ? 'active' : ''}`}
                            onClick={() => setActiveRole('student')}
                        >
                            <i className="bi bi-mortarboard-fill"></i> Tampilan Mahasiswa (Pengisian KRS)
                        </button>
                    </div>
                )}

                {/* VIEW SWITCHER */}
                {activeRole === 'admin' ? (
                    <AdminView
                        submissions={submissionsList}
                        avColors={avColors}
                        onViewDetail={handleViewDetail}
                        onApprove={handleApprove}
                        onReject={handleReject}
                        onBulkApproveClick={() => setIsBulkApproveOpen(true)}
                        processingId={processingId}
                    />
                ) : (
                    <StudentView
                        catalog={mkCatalog}
                        onSubmitKrs={handleStudentSubmitKrs}
                        showToast={handleShowToast}
                        submission={submissionsList.find(s => s.nim === '22101001') || null}
                    />
                )}
            </div>

            {/* MODALS */}
            <ModalApprovalDetail
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                submission={selectedDetailSubmission}
                avColors={avColors}
                onApprove={handleApprove}
                onReject={handleReject}
                onRequestRevision={handleRequestRevision}
                isProcessing={processingId !== null && selectedDetailSubmission !== null && processingId === selectedDetailSubmission.id}
            />

            <ModalBulkApprove
                isOpen={isBulkApproveOpen}
                onClose={() => setIsBulkApproveOpen(false)}
                onApproveAll={handleBulkApprove}
            />

            <ModalSettingKRS
                isOpen={isSettingOpen}
                onClose={() => setIsSettingOpen(false)}
                onSave={handleSaveSettings}
            />

            <ModalSuccessSubmit
                isOpen={isSuccessOpen}
                onClose={() => setIsSuccessOpen(false)}
                courseCount={successSummary.count}
                sksCount={successSummary.sks}
            />

            <Toast toast={toast} />
        </AuthenticatedLayout>
    );
}
