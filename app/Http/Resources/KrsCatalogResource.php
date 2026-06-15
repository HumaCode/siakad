<?php

namespace App\Http\Resources;

use App\Models\JadwalKuliah;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class KrsCatalogResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $schedule = JadwalKuliah::where('mata_kuliah_id', $this->id)->first();
        
        $hariFull = $schedule->hari ?? 'Senin';
        $hariShort = match ($hariFull) {
            'Senin' => 'Sen',
            'Selasa' => 'Sel',
            'Rabu' => 'Rab',
            'Kamis' => 'Kam',
            'Jumat' => 'Jum',
            'Sabtu' => 'Sab',
            'Minggu' => 'Min',
            default => 'Sen'
        };
        
        $ruangName = $schedule->ruangan->nama_ruangan ?? 'R.304';
        $time = $schedule ? substr($schedule->jam_mulai, 0, 5) : '07:00';
        $jadwal = $hariFull . ' ' . $time;

        $colors = [
            'TI501' => '#1a56db',
            'TI502' => '#0d9488',
            'TI503' => '#7c3aed',
            'TI504' => '#16a34a',
            'TI505' => '#f59e0b',
            'TI506' => '#e11d48',
            'TI507' => '#4338ca',
            'TI508' => '#ea580c',
            'TI509' => '#0284c7',
        ];
        $warna = $colors[$this->kode] ?? '#64748b';

        $dosenName = 'Belum Ditentukan';
        if ($this->dosen) {
            $dosenName = ($this->dosen->gelar_depan ? $this->dosen->gelar_depan . ' ' : '') . 
                         $this->dosen->nama . 
                         ($this->dosen->gelar_belakang ? ', ' . $this->dosen->gelar_belakang : '');
        }

        return [
            'kode' => $this->kode,
            'nama' => $this->nama,
            'sks' => $this->sks,
            'jenis' => $this->jenis,
            'dosen' => $dosenName,
            'jadwal' => $jadwal,
            'hari' => $hariShort,
            'time' => $time,
            'ruang' => $ruangName,
            'slot' => 'A',
            'warna' => $warna,
            'status' => $this->status === 'Aktif' ? 'available' : 'unavailable',
        ];
    }
}
