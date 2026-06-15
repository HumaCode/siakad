<?php

namespace App\Http\Controllers\MainMenu;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KrsController extends Controller
{
    public function index(Request $request): Response
    {
        $stats = [
            'total_mhs' => 11842,
            'krs_disetujui' => 9247,
            'menunggu_approval' => 1438,
            'krs_ditolak' => 142,
            'belum_mengisi' => 1015,
            'rata_rata_sks' => 19.4,
        ];

        $submissions = [
            [
                'id' => 1,
                'nim' => '22101001',
                'nama' => 'Budi Santoso',
                'initials' => 'BS',
                'prodi' => 'Teknik Informatika',
                'semester' => 'Sem 5',
                'mk' => ['Algoritma & Pemrog.', 'Basis Data Lanjut', 'RPL', 'Jaringan Komputer', 'Metode Penelitian'],
                'sks' => 20,
                'status' => 'pending',
                'tgl' => '05 Jun 2026 · 09:14',
                'dosenWali' => 'Dr. Rina W.',
                'catatan' => 'Mohon review MK pilihan saya, pak.'
            ],
            [
                'id' => 2,
                'nim' => '22101002',
                'nama' => 'Siti Rahayu',
                'initials' => 'SR',
                'prodi' => 'Sistem Informasi',
                'semester' => 'Sem 5',
                'mk' => ['Analisis Sistem', 'Manajemen SI', 'Basis Data', 'Pemodelan Proses'],
                'sks' => 18,
                'status' => 'pending',
                'tgl' => '05 Jun 2026 · 08:42',
                'dosenWali' => 'Dr. Maya S.',
                'catatan' => ''
            ],
            [
                'id' => 3,
                'nim' => '22101003',
                'nama' => 'Rizki Pratama',
                'initials' => 'RP',
                'prodi' => 'Teknik Informatika',
                'semester' => 'Sem 3',
                'mk' => ['Pemrograman OOP', 'Struktur Data', 'Matematika Diskrit'],
                'sks' => 16,
                'status' => 'approved',
                'tgl' => '04 Jun 2026 · 14:22',
                'dosenWali' => 'Dr. Budi S.',
                'catatan' => ''
            ],
            [
                'id' => 4,
                'nim' => '22101004',
                'nama' => 'Dewi Kartika',
                'initials' => 'DK',
                'prodi' => 'Manajemen Bisnis',
                'semester' => 'Sem 5',
                'mk' => ['Manajemen Keuangan', 'Pemasaran Digital', 'Kewirausahaan', 'Manajemen SDM'],
                'sks' => 18,
                'status' => 'approved',
                'tgl' => '04 Jun 2026 · 11:10',
                'dosenWali' => 'Prof. Hendra K.',
                'catatan' => ''
            ],
            [
                'id' => 5,
                'nim' => '22101005',
                'nama' => 'Ahmad Fauzi',
                'initials' => 'AF',
                'prodi' => 'Teknik Informatika',
                'semester' => 'Sem 7',
                'mk' => ['Skripsi', 'Kerja Praktek', 'Seminar Hasil'],
                'sks' => 10,
                'status' => 'rejected',
                'tgl' => '04 Jun 2026 · 09:30',
                'dosenWali' => 'Dr. Rina W.',
                'catatan' => 'Prasyarat belum terpenuhi.'
            ],
            [
                'id' => 6,
                'nim' => '22101006',
                'nama' => 'Nurul Aini',
                'initials' => 'NA',
                'prodi' => 'Ilmu Hukum',
                'semester' => 'Sem 5',
                'mk' => ['Hukum Pidana', 'Hukum Perdata', 'Hukum Acara', 'Hukum Tata Negara', 'Kriminologi'],
                'sks' => 22,
                'status' => 'pending',
                'tgl' => '05 Jun 2026 · 07:55',
                'dosenWali' => 'Dr. Sari D.',
                'catatan' => 'Apakah saya bisa ambil 22 SKS bu?'
            ],
            [
                'id' => 7,
                'nim' => '22101007',
                'nama' => 'Yoga Pratama',
                'initials' => 'YP',
                'prodi' => 'Teknik Elektro',
                'semester' => 'Sem 3',
                'mk' => ['Rangkaian Listrik', 'Elektronika Dasar', 'Matematika Teknik'],
                'sks' => 16,
                'status' => 'revision',
                'tgl' => '03 Jun 2026 · 16:40',
                'dosenWali' => 'Ir. Baskoro A.',
                'catatan' => ''
            ],
            [
                'id' => 8,
                'nim' => '22101008',
                'nama' => 'Linda Susanti',
                'initials' => 'LS',
                'prodi' => 'Teknik Informatika',
                'semester' => 'Sem 5',
                'mk' => ['Keamanan Siber', 'Machine Learning', 'Mobile Computing', 'RPL', 'Basis Data Lanjut'],
                'sks' => 24,
                'status' => 'approved',
                'tgl' => '03 Jun 2026 · 13:22',
                'dosenWali' => 'Dr. Budi S.',
                'catatan' => ''
            ],
        ];

        $mkCatalog = [
            ['kode' => 'TI501', 'nama' => 'Algoritma & Pemrograman', 'sks' => 3, 'jenis' => 'Wajib', 'dosen' => 'Dr. Budi S.', 'jadwal' => 'Senin 07:00', 'hari' => 'Sen', 'time' => '07:00', 'ruang' => 'R.304', 'slot' => 'A', 'warna' => '#1a56db', 'status' => 'available'],
            ['kode' => 'TI502', 'nama' => 'Basis Data Lanjut', 'sks' => 3, 'jenis' => 'Wajib', 'dosen' => 'Dr. Rina W.', 'jadwal' => 'Selasa 10:20', 'hari' => 'Sel', 'time' => '10:20', 'ruang' => 'Lab TI', 'slot' => 'B', 'warna' => '#0d9488', 'status' => 'available'],
            ['kode' => 'TI503', 'nama' => 'Rekayasa Perangkat Lunak', 'sks' => 3, 'jenis' => 'Wajib', 'dosen' => 'Drs. Hendra', 'jadwal' => 'Rabu 08:40', 'hari' => 'Rab', 'time' => '08:40', 'ruang' => 'R.205', 'slot' => 'C', 'warna' => '#7c3aed', 'status' => 'available'],
            ['kode' => 'TI504', 'nama' => 'Jaringan Komputer', 'sks' => 2, 'jenis' => 'Wajib', 'dosen' => 'Ir. Surya P.', 'jadwal' => 'Kamis 13:00', 'hari' => 'Kam', 'time' => '13:00', 'ruang' => 'Lab Jaringan', 'slot' => 'A', 'warna' => '#16a34a', 'status' => 'available'],
            ['kode' => 'TI505', 'nama' => 'Metode Penelitian', 'sks' => 2, 'jenis' => 'Wajib', 'dosen' => 'Prof. Agus M.', 'jadwal' => 'Jumat 08:40', 'hari' => 'Jum', 'time' => '08:40', 'ruang' => 'R.101', 'slot' => 'B', 'warna' => '#f59e0b', 'status' => 'available'],
            ['kode' => 'TI506', 'nama' => 'Keamanan Siber', 'sks' => 3, 'jenis' => 'Pilihan', 'dosen' => 'Dr. Andi K.', 'jadwal' => 'Selasa 07:00', 'hari' => 'Sel', 'time' => '07:00', 'ruang' => 'Lab TI', 'slot' => 'A', 'warna' => '#e11d48', 'status' => 'available'],
            ['kode' => 'TI507', 'nama' => 'Machine Learning', 'sks' => 3, 'jenis' => 'Pilihan', 'dosen' => 'Dr. Fajar N.', 'jadwal' => 'Rabu 13:00', 'hari' => 'Rab', 'time' => '13:00', 'ruang' => 'Lab AI', 'slot' => 'C', 'warna' => '#4338ca', 'status' => 'available'],
            ['kode' => 'TI508', 'nama' => 'Mobile Computing', 'sks' => 3, 'jenis' => 'Pilihan', 'dosen' => 'M. Saleh P.', 'jadwal' => 'Kamis 10:20', 'hari' => 'Kam', 'time' => '10:20', 'ruang' => 'Lab Mobile', 'slot' => 'B', 'warna' => '#ea580c', 'status' => 'available'],
            ['kode' => 'TI509', 'nama' => 'Cloud Computing', 'sks' => 3, 'jenis' => 'Pilihan', 'dosen' => 'Dr. Budi S.', 'jadwal' => 'Senin 13:00', 'hari' => 'Sen', 'time' => '13:00', 'ruang' => 'R.304', 'slot' => 'C', 'warna' => '#0284c7', 'status' => 'available'],
        ];

        return Inertia::render('MainMenu/Krs/Krs', [
            'stats' => $stats,
            'submissions' => $submissions,
            'mkCatalog' => $mkCatalog,
        ]);
    }
}
