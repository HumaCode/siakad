<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class KrsSubmissionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $mkNames = $this->mataKuliahs->pluck('nama')->toArray();
        $sksSum = $this->mataKuliahs->sum('sks');
        $prodiName = $this->mahasiswa->prodi->nama ?? 'Umum';
        $dosenWaliName = $this->mahasiswa->dosenWali->nama ?? 'Belum Ditentukan';
        $fakultasName = $this->mahasiswa->prodi->fakultas->nama ?? $this->mahasiswa->fakultas ?? 'Teknologi Informasi';
        $angkatan = $this->mahasiswa->angkatan ?? '2022';
        $statusAkademik = $this->mahasiswa->status_akademik ?? 'aktif';

        // Deterministic IPK & SKS Lulus calculation matching original controller logic
        $hash = 0;
        $str = $this->mahasiswa->nim ?: '';
        for ($i = 0; $i < strlen($str); $i++) {
            $hash = ord($str[$i]) + (($hash << 5) - $hash);
        }
        $hash = abs($hash);
        $ipk = number_format(3.0 + ($hash % 10) * 0.09, 2);
        $sksLulus = 60 + ($hash % 85);
        
        $initials = collect(explode(' ', $this->mahasiswa->nama))
            ->map(fn($n) => substr($n, 0, 1))
            ->take(2)
            ->join('');

        return [
            'id' => $this->id,
            'nim' => $this->mahasiswa->nim,
            'nama' => $this->mahasiswa->nama,
            'initials' => $initials,
            'foto_url' => $this->mahasiswa->getFirstMediaUrl('foto'),
            'prodi' => $prodiName,
            'fakultas' => $fakultasName,
            'angkatan' => $angkatan,
            'statusAkademik' => $statusAkademik,
            'semester' => 'Sem ' . ($this->mahasiswa->semester_saat_ini ?? 5),
            'mk' => $mkNames,
            'sks' => $sksSum,
            'ipk' => $ipk,
            'sksLulus' => $sksLulus,
            'status' => $this->status,
            'tgl' => $this->updated_at->translatedFormat('d M Y · H:i'),
            'dosenWali' => $dosenWaliName,
            'catatan' => $this->catatan ?? '',
        ];
    }
}
