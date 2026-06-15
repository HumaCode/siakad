import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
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

    // App states
    const [activeRole, setActiveRole] = useState<'admin' | 'student'>('admin');
    const [submissionsList, setSubmissionsList] = useState(submissions);
    const [statsState, setStatsState] = useState(stats);

    // Modal states
    const [selectedDetailSubmission, setSelectedDetailSubmission] = useState<typeof submissions[0] | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isBulkApproveOpen, setIsBulkApproveOpen] = useState(false);
    const [isSettingOpen, setIsSettingOpen] = useState(false);
    const [isSuccessOpen, setIsSuccessOpen] = useState(false);
    const [successSummary, setSuccessSummary] = useState({ count: 0, sks: 0 });

    // Toast show wrapper
    const handleShowToast = (msg: string, type: 'success' | 'error' = 'success') => {
        triggerToast(msg, type === 'success' ? 'success' : 'danger');
    };

    // Actions
    const handleApprove = (id: number, catatan?: string) => {
        setSubmissionsList(prev => 
            prev.map(item => item.id === id ? { ...item, status: 'approved', catatan: catatan || item.catatan } : item)
        );
        // Recalculate stats
        setStatsState(prev => {
            const isPrevPending = submissionsList.find(s => s.id === id)?.status === 'pending';
            if (isPrevPending) {
                return {
                    ...prev,
                    krs_disetujui: prev.krs_disetujui + 1,
                    menunggu_approval: Math.max(0, prev.menunggu_approval - 1)
                };
            }
            return prev;
        });

        setIsDetailOpen(false);
        handleShowToast('KRS berhasil disetujui!', 'success');
    };

    const handleReject = (id: number, catatan?: string) => {
        setSubmissionsList(prev => 
            prev.map(item => item.id === id ? { ...item, status: 'rejected', catatan: catatan || item.catatan } : item)
        );
        // Recalculate stats
        setStatsState(prev => {
            const isPrevPending = submissionsList.find(s => s.id === id)?.status === 'pending';
            if (isPrevPending) {
                return {
                    ...prev,
                    krs_ditolak: prev.krs_ditolak + 1,
                    menunggu_approval: Math.max(0, prev.menunggu_approval - 1)
                };
            }
            return prev;
        });

        setIsDetailOpen(false);
        handleShowToast('KRS ditolak. Mahasiswa akan diberi notifikasi.', 'error');
    };

    const handleRequestRevision = (id: number, catatan?: string) => {
        setSubmissionsList(prev => 
            prev.map(item => item.id === id ? { ...item, status: 'revision', catatan: catatan || item.catatan } : item)
        );
        // Recalculate stats
        setStatsState(prev => {
            const isPrevPending = submissionsList.find(s => s.id === id)?.status === 'pending';
            if (isPrevPending) {
                return {
                    ...prev,
                    menunggu_approval: Math.max(0, prev.menunggu_approval - 1)
                };
            }
            return prev;
        });

        setIsDetailOpen(false);
        triggerToast('Permintaan revisi KRS telah dikirim.', 'info');
    };

    const handleBulkApprove = () => {
        setSubmissionsList(prev => 
            prev.map(item => item.status === 'pending' ? { ...item, status: 'approved' } : item)
        );
        
        const pendingCount = submissionsList.filter(s => s.status === 'pending').length;
        setStatsState(prev => ({
            ...prev,
            krs_disetujui: prev.krs_disetujui + pendingCount,
            menunggu_approval: Math.max(0, prev.menunggu_approval - pendingCount)
        }));

        setIsBulkApproveOpen(false);
        handleShowToast(`${pendingCount} KRS berhasil disetujui!`, 'success');
    };

    const handleSaveSettings = () => {
        setIsSettingOpen(false);
        handleShowToast('Pengaturan KRS berhasil disimpan', 'success');
    };

    const handleStudentSubmitKrs = (courseCount: number, sksCount: number) => {
        setSuccessSummary({ count: courseCount, sks: sksCount });
        setIsSuccessOpen(true);
        // Update Budi Santoso's status to pending and update SKS
        setSubmissionsList(prev => 
            prev.map(item => item.nim === '22101001' ? { 
                ...item, 
                status: 'pending', 
                sks: sksCount,
                catatan: '' // Clear warning notes since student resubmitted
            } : item)
        );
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
                    <div className="ph-right">
                        <button className="btn-ph btn-ph-white" onClick={() => setIsBulkApproveOpen(true)}>
                            <i className="bi bi-check-all"></i> Approve Massal
                        </button>
                        <button className="btn-ph btn-ph-solid" onClick={() => setIsSettingOpen(true)}>
                            <i className="bi bi-sliders"></i> Pengaturan KRS
                        </button>
                    </div>
                </div>

                {/* PERIOD NOTICE */}
                <PeriodNotice />

                {/* STAT CARDS */}
                <StatCards stats={statsState} />

                {/* ROLE TOGGLE */}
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

                {/* VIEW SWITCHER */}
                {activeRole === 'admin' ? (
                    <AdminView
                        submissions={submissionsList}
                        avColors={avColors}
                        onViewDetail={handleViewDetail}
                        onApprove={handleApprove}
                        onReject={handleReject}
                        onBulkApproveClick={() => setIsBulkApproveOpen(true)}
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
