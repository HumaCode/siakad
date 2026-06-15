<?php

namespace App\Repositories\Interfaces;

use App\Models\Krs;
use Illuminate\Support\Collection;

interface KrsRepositoryInterface
{
    /**
     * Get the active academic year.
     */
    public function getActiveTahunAkademik();

    /**
     * Count the total number of students.
     */
    public function countTotalMahasiswa(): int;

    /**
     * Get KRS stats for a specific academic year.
     */
    public function getKrsStats($tahunAkademikId): array;

    /**
     * Get KRS submissions list with all necessary relations loaded.
     */
    public function getKrsListWithRelations($tahunAkademikId): Collection;

    /**
     * Get all courses catalog with schedules, rooms, and lecturers.
     */
    public function getMataKuliahCatalog(): Collection;

    /**
     * Find a KRS record by ID.
     */
    public function findKrs(string $id): Krs;

    /**
     * Update a KRS record.
     */
    public function updateKrs(Krs $krs, array $data): bool;

    /**
     * Bulk approve all pending KRS records in a specific academic year.
     */
    public function bulkApprovePending($tahunAkademikId): int;

    /**
     * Find a student record by user ID.
     */
    public function findMahasiswaByUserId($userId);

    /**
     * Find a student record by NIM.
     */
    public function findMahasiswaByNim(string $nim);

    /**
     * Update or create a KRS entry for a student in a specific academic year.
     */
    public function getOrCreateKrs(string $mahasiswaId, string $tahunAkademikId, array $data): Krs;

    /**
     * Sync KRS items with the provided course codes.
     */
    public function syncKrsItems(Krs $krs, array $courseCodes): void;
}
