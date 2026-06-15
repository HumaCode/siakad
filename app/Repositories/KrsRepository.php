<?php

namespace App\Repositories;

use App\Models\Krs;
use App\Models\KrsItem;
use App\Models\Mahasiswa;
use App\Models\MataKuliah;
use App\Models\TahunAkademik;
use App\Repositories\Interfaces\KrsRepositoryInterface;
use Illuminate\Support\Collection;

class KrsRepository implements KrsRepositoryInterface
{
    /**
     * Get the active academic year.
     */
    public function getActiveTahunAkademik()
    {
        return TahunAkademik::where('status', true)->first() 
            ?? TahunAkademik::first();
    }

    /**
     * Count the total number of students.
     */
    public function countTotalMahasiswa(): int
    {
        return Mahasiswa::count();
    }

    /**
     * Get KRS stats for a specific academic year.
     */
    public function getKrsStats($tahunAkademikId): array
    {
        if (!$tahunAkademikId) {
            return [
                'krs_disetujui' => 0,
                'menunggu_approval' => 0,
                'krs_ditolak' => 0,
                'krs_revisi' => 0,
                'krs_total' => 0,
                'rata_rata_sks' => 0,
            ];
        }

        $approvedCount = Krs::where('tahun_akademik_id', $tahunAkademikId)->where('status', 'approved')->count();
        $pendingCount = Krs::where('tahun_akademik_id', $tahunAkademikId)->where('status', 'pending')->count();
        $rejectedCount = Krs::where('tahun_akademik_id', $tahunAkademikId)->where('status', 'rejected')->count();
        $revisionCount = Krs::where('tahun_akademik_id', $tahunAkademikId)->where('status', 'revision')->count();
        $submittedCount = Krs::where('tahun_akademik_id', $tahunAkademikId)->count();

        $krsSksSums = Krs::where('tahun_akademik_id', $tahunAkademikId)
            ->with('mataKuliahs')
            ->get()
            ->map(fn($krs) => $krs->mataKuliahs->sum('sks'));
        $avgSks = $krsSksSums->isEmpty() ? 0 : round($krsSksSums->average(), 1);

        return [
            'krs_disetujui' => $approvedCount,
            'menunggu_approval' => $pendingCount,
            'krs_ditolak' => $rejectedCount,
            'krs_revisi' => $revisionCount,
            'krs_total' => $submittedCount,
            'rata_rata_sks' => $avgSks,
        ];
    }

    /**
     * Get KRS submissions list with all necessary relations loaded.
     */
    public function getKrsListWithRelations($tahunAkademikId): Collection
    {
        if (!$tahunAkademikId) {
            return collect();
        }

        return Krs::with(['mahasiswa.prodi.fakultas', 'mahasiswa.dosenWali', 'mataKuliahs'])
            ->where('tahun_akademik_id', $tahunAkademikId)
            ->get();
    }

    /**
     * Get all courses catalog with schedules, rooms, and lecturers.
     */
    public function getMataKuliahCatalog(): Collection
    {
        return MataKuliah::with(['dosen', 'prodi'])->get();
    }

    /**
     * Find a KRS record by ID.
     */
    public function findKrs(string $id): Krs
    {
        return Krs::findOrFail($id);
    }

    /**
     * Update a KRS record.
     */
    public function updateKrs(Krs $krs, array $data): bool
    {
        return $krs->update($data);
    }

    /**
     * Bulk approve all pending KRS records in a specific academic year.
     */
    public function bulkApprovePending($tahunAkademikId): int
    {
        if (!$tahunAkademikId) {
            return 0;
        }

        return Krs::where('tahun_akademik_id', $tahunAkademikId)
            ->where('status', 'pending')
            ->update(['status' => 'approved']);
    }

    /**
     * Find a student record by user ID.
     */
    public function findMahasiswaByUserId($userId)
    {
        return Mahasiswa::where('user_id', $userId)->first();
    }

    /**
     * Find a student record by NIM.
     */
    public function findMahasiswaByNim(string $nim)
    {
        return Mahasiswa::where('nim', $nim)->first();
    }

    /**
     * Update or create a KRS entry for a student in a specific academic year.
     */
    public function getOrCreateKrs(string $mahasiswaId, string $tahunAkademikId, array $data): Krs
    {
        return Krs::updateOrCreate(
            [
                'mahasiswa_id' => $mahasiswaId,
                'tahun_akademik_id' => $tahunAkademikId,
            ],
            $data
        );
    }

    /**
     * Sync KRS items with the provided course codes.
     */
    public function syncKrsItems(Krs $krs, array $courseCodes): void
    {
        KrsItem::where('krs_id', $krs->id)->delete();
        foreach ($courseCodes as $code) {
            $course = MataKuliah::where('kode', $code)->first();
            if ($course) {
                KrsItem::create([
                    'krs_id' => $krs->id,
                    'mata_kuliah_id' => $course->id,
                ]);
            }
        }
    }
}
