<?php

namespace App\Services;

use App\Http\Resources\KrsCatalogResource;
use App\Http\Resources\KrsSubmissionResource;
use App\Repositories\Interfaces\KrsRepositoryInterface;
use Illuminate\Support\Facades\DB;

class KrsService
{
    protected KrsRepositoryInterface $krsRepository;

    /**
     * KrsService constructor.
     */
    public function __construct(KrsRepositoryInterface $krsRepository)
    {
        $this->krsRepository = $krsRepository;
    }

    /**
     * Get KRS data (stats, submissions, and catalog).
     */
    public function getKrsData(): array
    {
        $activeTA = $this->krsRepository->getActiveTahunAkademik();
        $totalMhs = $this->krsRepository->countTotalMahasiswa();

        $statsRaw = $this->krsRepository->getKrsStats($activeTA?->id);
        
        $stats = [
            'total_mhs' => $totalMhs,
            'krs_disetujui' => $statsRaw['krs_disetujui'],
            'menunggu_approval' => $statsRaw['menunggu_approval'],
            'krs_ditolak' => $statsRaw['krs_ditolak'],
            'belum_mengisi' => max(0, $totalMhs - $statsRaw['krs_total']),
            'rata_rata_sks' => $statsRaw['rata_rata_sks'],
        ];

        $krsList = $this->krsRepository->getKrsListWithRelations($activeTA?->id);
        $submissions = KrsSubmissionResource::collection($krsList)->resolve();

        $catalogRaw = $this->krsRepository->getMataKuliahCatalog();
        $mkCatalog = KrsCatalogResource::collection($catalogRaw)->resolve();

        return [
            'stats' => $stats,
            'submissions' => $submissions,
            'mkCatalog' => $mkCatalog,
        ];
    }

    /**
     * Approve a KRS submission.
     */
    public function approveKrs(string $id, ?string $catatan): bool
    {
        $krs = $this->krsRepository->findKrs($id);
        return $this->krsRepository->updateKrs($krs, [
            'status' => 'approved',
            'catatan' => $catatan ?? $krs->catatan,
        ]);
    }

    /**
     * Reject a KRS submission.
     */
    public function rejectKrs(string $id, ?string $catatan): bool
    {
        $krs = $this->krsRepository->findKrs($id);
        return $this->krsRepository->updateKrs($krs, [
            'status' => 'rejected',
            'catatan' => $catatan,
        ]);
    }

    /**
     * Mark a KRS submission as needing revision.
     */
    public function revisionKrs(string $id, ?string $catatan): bool
    {
        $krs = $this->krsRepository->findKrs($id);
        return $this->krsRepository->updateKrs($krs, [
            'status' => 'revision',
            'catatan' => $catatan,
        ]);
    }

    /**
     * Bulk approve all pending KRS submissions.
     */
    public function bulkApproveKrs(): int
    {
        $activeTA = $this->krsRepository->getActiveTahunAkademik();
        return $this->krsRepository->bulkApprovePending($activeTA?->id);
    }

    /**
     * Submit a student KRS.
     */
    public function submitKrs(array $courseCodes, ?string $notes, $userId): void
    {
        $mahasiswa = null;
        if ($userId) {
            $mahasiswa = $this->krsRepository->findMahasiswaByUserId($userId);
        }
        if (!$mahasiswa) {
            $mahasiswa = $this->krsRepository->findMahasiswaByNim('22101001');
        }

        if (!$mahasiswa) {
            throw new \Exception('Mahasiswa tidak ditemukan.');
        }

        $activeTA = $this->krsRepository->getActiveTahunAkademik();
        if (!$activeTA) {
            throw new \Exception('Tahun akademik aktif tidak ditemukan.');
        }

        DB::transaction(function () use ($mahasiswa, $activeTA, $notes, $courseCodes) {
            $krs = $this->krsRepository->getOrCreateKrs(
                $mahasiswa->id,
                $activeTA->id,
                [
                    'status' => 'pending',
                    'catatan' => $notes ?? '',
                ]
            );

            $this->krsRepository->syncKrsItems($krs, $courseCodes);
        });
    }
}
