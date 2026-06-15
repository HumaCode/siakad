<?php

namespace App\Http\Controllers\MainMenu;

use App\Http\Controllers\Controller;
use App\Models\Krs;
use App\Models\KrsItem;
use App\Models\Mahasiswa;
use App\Models\MataKuliah;
use App\Models\JadwalKuliah;
use App\Models\TahunAkademik;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KrsController extends Controller
{
    public function index(Request $request): Response
    {
        $activeTA = TahunAkademik::where('status', true)->first() 
            ?? TahunAkademik::first();

        // 1. Calculate Stats
        $totalMhs = Mahasiswa::count();
        $approvedCount = 0;
        $pendingCount = 0;
        $rejectedCount = 0;
        $revisionCount = 0;
        $submittedCount = 0;
        $avgSks = 0;

        if ($activeTA) {
            $approvedCount = Krs::where('tahun_akademik_id', $activeTA->id)->where('status', 'approved')->count();
            $pendingCount = Krs::where('tahun_akademik_id', $activeTA->id)->where('status', 'pending')->count();
            $rejectedCount = Krs::where('tahun_akademik_id', $activeTA->id)->where('status', 'rejected')->count();
            $revisionCount = Krs::where('tahun_akademik_id', $activeTA->id)->where('status', 'revision')->count();
            $submittedCount = Krs::where('tahun_akademik_id', $activeTA->id)->count();

            $krsSksSums = Krs::where('tahun_akademik_id', $activeTA->id)
                ->with('mataKuliahs')
                ->get()
                ->map(fn($krs) => $krs->mataKuliahs->sum('sks'));
            $avgSks = $krsSksSums->isEmpty() ? 0 : round($krsSksSums->average(), 1);
        }

        $stats = [
            'total_mhs' => $totalMhs,
            'krs_disetujui' => $approvedCount,
            'menunggu_approval' => $pendingCount,
            'krs_ditolak' => $rejectedCount,
            'belum_mengisi' => max(0, $totalMhs - $submittedCount),
            'rata_rata_sks' => $avgSks,
        ];

        // 2. Fetch Submissions
        $submissions = [];
        if ($activeTA) {
            $krsList = Krs::with(['mahasiswa.prodi.fakultas', 'mahasiswa.dosenWali', 'mataKuliahs'])
                ->where('tahun_akademik_id', $activeTA->id)
                ->get();

            $submissions = $krsList->map(function ($krs) {
                $mkNames = $krs->mataKuliahs->pluck('nama')->toArray();
                $sksSum = $krs->mataKuliahs->sum('sks');
                $prodiName = $krs->mahasiswa->prodi->nama ?? 'Umum';
                $dosenWaliName = $krs->mahasiswa->dosenWali->nama ?? 'Belum Ditentukan';
                $fakultasName = $krs->mahasiswa->prodi->fakultas->nama ?? $krs->mahasiswa->fakultas ?? 'Teknologi Informasi';
                $angkatan = $krs->mahasiswa->angkatan ?? '2022';
                $statusAkademik = $krs->mahasiswa->status_akademik ?? 'aktif';

                // Deterministic IPK & SKS Lulus calculation matching Mahasiswa page
                $hash = 0;
                $str = $krs->mahasiswa->nim ?: '';
                for ($i = 0; $i < strlen($str); $i++) {
                    $hash = ord($str[$i]) + (($hash << 5) - $hash);
                }
                $hash = abs($hash);
                $ipk = number_format(3.0 + ($hash % 10) * 0.09, 2);
                $sksLulus = 60 + ($hash % 85);
                
                $initials = collect(explode(' ', $krs->mahasiswa->nama))
                    ->map(fn($n) => substr($n, 0, 1))
                    ->take(2)
                    ->join('');

                return [
                    'id' => $krs->id,
                    'nim' => $krs->mahasiswa->nim,
                    'nama' => $krs->mahasiswa->nama,
                    'initials' => $initials,
                    'foto_url' => $krs->mahasiswa->getFirstMediaUrl('foto'),
                    'prodi' => $prodiName,
                    'fakultas' => $fakultasName,
                    'angkatan' => $angkatan,
                    'statusAkademik' => $statusAkademik,
                    'semester' => 'Sem ' . ($krs->mahasiswa->semester_saat_ini ?? 5),
                    'mk' => $mkNames,
                    'sks' => $sksSum,
                    'ipk' => $ipk,
                    'sksLulus' => $sksLulus,
                    'status' => $krs->status,
                    'tgl' => $krs->updated_at->translatedFormat('d M Y · H:i'),
                    'dosenWali' => $dosenWaliName,
                    'catatan' => $krs->catatan ?? ''
                ];
            })->toArray();
        }

        // 3. Fetch Course Catalog
        $mkCatalog = MataKuliah::with(['dosen', 'prodi'])
            ->get()
            ->map(function ($mk) {
                $schedule = JadwalKuliah::where('mata_kuliah_id', $mk->id)->first();
                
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
                $warna = $colors[$mk->kode] ?? '#64748b';

                return [
                    'kode' => $mk->kode,
                    'nama' => $mk->nama,
                    'sks' => $mk->sks,
                    'jenis' => $mk->jenis,
                    'dosen' => $mk->dosen ? ($mk->dosen->gelar_depan ? $mk->dosen->gelar_depan . ' ' : '') . $mk->dosen->nama . ($mk->dosen->gelar_belakang ? ', ' . $mk->dosen->gelar_belakang : '') : 'Belum Ditentukan',
                    'jadwal' => $jadwal,
                    'hari' => $hariShort,
                    'time' => $time,
                    'ruang' => $ruangName,
                    'slot' => 'A',
                    'warna' => $warna,
                    'status' => $mk->status === 'Aktif' ? 'available' : 'unavailable',
                ];
            })->toArray();

        return Inertia::render('MainMenu/Krs/Krs', [
            'stats' => $stats,
            'submissions' => $submissions,
            'mkCatalog' => $mkCatalog,
        ]);
    }

    public function approve(Request $request, $id)
    {
        $krs = Krs::findOrFail($id);
        $krs->update([
            'status' => 'approved',
            'catatan' => $request->input('catatan') ?? $krs->catatan,
        ]);

        return back();
    }

    public function reject(Request $request, $id)
    {
        $krs = Krs::findOrFail($id);
        $krs->update([
            'status' => 'rejected',
            'catatan' => $request->input('catatan'),
        ]);

        return back();
    }

    public function revision(Request $request, $id)
    {
        $krs = Krs::findOrFail($id);
        $krs->update([
            'status' => 'revision',
            'catatan' => $request->input('catatan'),
        ]);

        return back();
    }

    public function bulkApprove(Request $request)
    {
        $activeTA = TahunAkademik::where('status', true)->first() 
            ?? TahunAkademik::first();

        if ($activeTA) {
            Krs::where('tahun_akademik_id', $activeTA->id)
                ->where('status', 'pending')
                ->update(['status' => 'approved']);
        }

        return back();
    }

    public function submit(Request $request)
    {
        $request->validate([
            'course_codes' => 'required|array',
            'course_codes.*' => 'exists:mata_kuliahs,kode',
            'notes' => 'nullable|string',
        ]);

        $user = auth()->user();
        $mahasiswa = null;
        if ($user) {
            $mahasiswa = Mahasiswa::where('user_id', $user->id)->first();
        }
        if (!$mahasiswa) {
            $mahasiswa = Mahasiswa::where('nim', '22101001')->first();
        }

        if (!$mahasiswa) {
            return back()->withErrors(['error' => 'Mahasiswa tidak ditemukan.']);
        }

        $activeTA = TahunAkademik::where('status', true)->first() 
            ?? TahunAkademik::first();

        if (!$activeTA) {
            return back()->withErrors(['error' => 'Tahun akademik aktif tidak ditemukan.']);
        }

        $krs = Krs::updateOrCreate(
            [
                'mahasiswa_id' => $mahasiswa->id,
                'tahun_akademik_id' => $activeTA->id,
            ],
            [
                'status' => 'pending',
                'catatan' => $request->input('notes') ?? '',
            ]
        );

        KrsItem::where('krs_id', $krs->id)->delete();
        foreach ($request->input('course_codes') as $code) {
            $course = MataKuliah::where('kode', $code)->first();
            if ($course) {
                KrsItem::create([
                    'krs_id' => $krs->id,
                    'mata_kuliah_id' => $course->id,
                ]);
            }
        }

        return back();
    }
}
