<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Mahasiswa;
use App\Models\Dosen;
use App\Models\Prodi;
use App\Models\TahunAkademik;
use App\Models\MataKuliah;
use App\Models\Krs;
use App\Models\KrsItem;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class KrsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Fetch relations
        $prodiTI  = Prodi::where('kode', 'IF')->first();
        $prodiSI  = Prodi::where('kode', 'SI')->first();
        $prodiMAT = Prodi::where('kode', 'MAT')->first();
        $prodiMAN = Prodi::where('kode', 'MAN')->first();

        $dosenTI  = Dosen::where('prodi_id', $prodiTI?->id)->first();
        $dosenSI  = Dosen::where('prodi_id', $prodiSI?->id)->first();
        $dosenMAT = Dosen::where('prodi_id', $prodiMAT?->id)->first();
        $dosenMAN = Dosen::where('prodi_id', $prodiMAN?->id)->first();

        $activeTA = TahunAkademik::where('status', true)->first() 
            ?? TahunAkademik::first();

        if (!$activeTA) {
            return;
        }

        // Define the 8 students
        $studentsData = [
            [
                'nim' => '22101001',
                'nama' => 'Budi Santoso',
                'email' => 'budi.mhs@siakad.com',
                'prodi' => $prodiTI,
                'dosen_wali' => $dosenTI,
                'status' => 'pending',
                'catatan_krs' => 'Mohon review MK pilihan saya, pak.',
                'course_codes' => ['TI501', 'TI502', 'TI503', 'TI504', 'TI505']
            ],
            [
                'nim' => '22101002',
                'nama' => 'Siti Rahayu',
                'email' => 'siti.mhs@siakad.com',
                'prodi' => $prodiSI,
                'dosen_wali' => $dosenSI,
                'status' => 'pending',
                'catatan_krs' => '',
                'course_codes' => ['SI401', 'SI402', 'SI403', 'SI404']
            ],
            [
                'nim' => '22101003',
                'nama' => 'Rizki Pratama',
                'email' => 'rizki.mhs@siakad.com',
                'prodi' => $prodiTI,
                'dosen_wali' => $dosenTI,
                'status' => 'approved',
                'catatan_krs' => '',
                'course_codes' => ['TI501', 'TI502', 'TI503']
            ],
            [
                'nim' => '22101004',
                'nama' => 'Dewi Kartika',
                'email' => 'dewi.k.mhs@siakad.com',
                'prodi' => $prodiMAN,
                'dosen_wali' => $dosenMAN,
                'status' => 'approved',
                'catatan_krs' => '',
                'course_codes' => ['MB301', 'MB302', 'MB401', 'MB402']
            ],
            [
                'nim' => '22101005',
                'nama' => 'Ahmad Fauzi',
                'email' => 'ahmad.mhs@siakad.com',
                'prodi' => $prodiTI,
                'dosen_wali' => $dosenTI,
                'status' => 'rejected',
                'catatan_krs' => 'Prasyarat belum terpenuhi.',
                'course_codes' => ['TI501', 'TI502', 'TI503']
            ],
            [
                'nim' => '22101006',
                'nama' => 'Nurul Aini',
                'email' => 'nurul.mhs@siakad.com',
                'prodi' => $prodiSI,
                'dosen_wali' => $dosenSI,
                'status' => 'pending',
                'catatan_krs' => 'Apakah saya bisa ambil 22 SKS bu?',
                'course_codes' => ['SI401', 'SI402', 'SI403', 'SI404']
            ],
            [
                'nim' => '22101007',
                'nama' => 'Yoga Pratama',
                'email' => 'yoga.mhs@siakad.com',
                'prodi' => $prodiMAT,
                'dosen_wali' => $dosenMAT,
                'status' => 'revision',
                'catatan_krs' => 'Harap ganti mata kuliah pilihan Anda.',
                'course_codes' => ['MAT301', 'MAT302', 'MAT401']
            ],
            [
                'nim' => '22101008',
                'nama' => 'Linda Susanti',
                'email' => 'linda.mhs@siakad.com',
                'prodi' => $prodiTI,
                'dosen_wali' => $dosenTI,
                'status' => 'approved',
                'catatan_krs' => '',
                'course_codes' => ['TI501', 'TI502', 'TI503', 'TI504', 'TI505', 'TI506']
            ],
        ];

        foreach ($studentsData as $data) {
            if (!$data['prodi']) {
                continue;
            }

            // Create User if not exists
            $user = User::where('email', $data['email'])->first();
            if (!$user) {
                $user = User::create([
                    'name' => $data['nama'],
                    'email' => $data['email'],
                    'username' => 'mhs_' . $data['nim'],
                    'password' => Hash::make('password'),
                ]);
                $user->assignRole('mahasiswa');
            }

            // Create Mahasiswa if not exists
            $mahasiswa = Mahasiswa::where('nim', $data['nim'])->first();
            if (!$mahasiswa) {
                $mahasiswa = Mahasiswa::create([
                    'user_id' => $user->id,
                    'nim' => $data['nim'],
                    'nama' => $data['nama'],
                    'prodi_id' => $data['prodi']->id,
                    'angkatan' => 2022,
                    'status_akademik' => 'aktif',
                    'dosen_wali_id' => $data['dosen_wali']?->id,
                    'semester_saat_ini' => 5,
                ]);
            }

            // Create KRS submission
            $krs = Krs::updateOrCreate(
                [
                    'mahasiswa_id' => $mahasiswa->id,
                    'tahun_akademik_id' => $activeTA->id,
                ],
                [
                    'status' => $data['status'],
                    'catatan' => $data['catatan_krs'],
                ]
            );

            // Create KRS items
            KrsItem::where('krs_id', $krs->id)->delete();
            foreach ($data['course_codes'] as $code) {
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
}
