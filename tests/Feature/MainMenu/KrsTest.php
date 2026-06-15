<?php

use App\Models\User;
use App\Models\Mahasiswa;
use App\Models\Fakultas;
use App\Models\Prodi;
use App\Models\TahunAkademik;
use App\Models\MataKuliah;
use App\Models\Krs;
use App\Models\KrsItem;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    // Create academic year
    $this->ta = TahunAkademik::create([
        'tahun' => '2025/2026',
        'semester' => 'ganjil',
        'status' => true,
    ]);

    // Create a Fakultas
    $this->fakultas = Fakultas::create([
        'kode' => 'FT',
        'nama' => 'Fakultas Teknik',
        'dekan' => 'Dekan Teknik'
    ]);

    // Create a Prodi
    $this->prodi = Prodi::create([
        'fakultas_id' => $this->fakultas->id,
        'kode' => 'IF',
        'nama' => 'Teknik Informatika',
        'jenjang' => 'S1',
        'kaprodi' => 'Kaprodi IF',
        'status' => 'Aktif',
        'deskripsi' => 'Desc',
        'sks' => 144,
        'lama_studi' => 8,
        'akreditasi' => 'A',
        'tahun' => 2025
    ]);

    // Create student user account
    $this->studentUser = User::create([
        'name' => 'Budi Santoso',
        'email' => 'budi.mhs@siakad.com',
        'password' => bcrypt('password')
    ]);

    // Create mahasiswa record
    $this->mahasiswa = Mahasiswa::create([
        'user_id' => $this->studentUser->id,
        'nim' => '22101001',
        'nama' => 'Budi Santoso',
        'prodi_id' => $this->prodi->id,
        'angkatan' => '2022',
        'status_akademik' => 'aktif',
        'email_pribadi' => 'budi@gmail.com'
    ]);

    // Create courses
    $this->mk1 = MataKuliah::create([
        'prodi_id' => $this->prodi->id,
        'kode' => 'TI501',
        'nama' => 'Algoritma & Pemrograman',
        'sks' => 3,
        'jenis' => 'Wajib',
        'sem' => 5,
        'status' => 'Aktif'
    ]);

    $this->mk2 = MataKuliah::create([
        'prodi_id' => $this->prodi->id,
        'kode' => 'TI502',
        'nama' => 'Basis Data Lanjut',
        'sks' => 3,
        'jenis' => 'Wajib',
        'sem' => 5,
        'status' => 'Aktif'
    ]);
});

test('user can view KRS index page', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->get('/krs-khs/pengajuan-krs');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('MainMenu/Krs/Krs')
        ->has('stats')
        ->has('submissions')
        ->has('mkCatalog')
    );
});

test('student can submit KRS', function () {
    $response = $this->actingAs($this->studentUser)
        ->post('/krs-khs/pengajuan-krs/submit', [
            'course_codes' => ['TI501', 'TI502'],
            'notes' => 'Please approve my KRS.'
        ]);

    $response->assertRedirect();
    
    $krs = Krs::where('mahasiswa_id', $this->mahasiswa->id)->first();
    expect($krs)->not->toBeNull();
    expect($krs->status)->toBe('pending');
    expect($krs->catatan)->toBe('Please approve my KRS.');

    $items = KrsItem::where('krs_id', $krs->id)->get();
    expect($items)->toHaveCount(2);
    expect($items->pluck('mata_kuliah_id'))->toContain($this->mk1->id, $this->mk2->id);
});

test('lecturer can approve KRS', function () {
    $krs = Krs::create([
        'mahasiswa_id' => $this->mahasiswa->id,
        'tahun_akademik_id' => $this->ta->id,
        'status' => 'pending',
    ]);

    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->post("/krs-khs/pengajuan-krs/{$krs->id}/approve", [
            'catatan' => 'Approved'
        ]);

    $response->assertRedirect();
    expect($krs->fresh()->status)->toBe('approved');
    expect($krs->fresh()->catatan)->toBe('Approved');
});

test('lecturer can reject KRS', function () {
    $krs = Krs::create([
        'mahasiswa_id' => $this->mahasiswa->id,
        'tahun_akademik_id' => $this->ta->id,
        'status' => 'pending',
    ]);

    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->post("/krs-khs/pengajuan-krs/{$krs->id}/reject", [
            'catatan' => 'Rejected'
        ]);

    $response->assertRedirect();
    expect($krs->fresh()->status)->toBe('rejected');
    expect($krs->fresh()->catatan)->toBe('Rejected');
});

test('lecturer can request revision on KRS', function () {
    $krs = Krs::create([
        'mahasiswa_id' => $this->mahasiswa->id,
        'tahun_akademik_id' => $this->ta->id,
        'status' => 'pending',
    ]);

    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->post("/krs-khs/pengajuan-krs/{$krs->id}/revision", [
            'catatan' => 'Please revise course selection.'
        ]);

    $response->assertRedirect();
    expect($krs->fresh()->status)->toBe('revision');
    expect($krs->fresh()->catatan)->toBe('Please revise course selection.');
});

test('lecturer can bulk approve pending KRS', function () {
    $krs1 = Krs::create([
        'mahasiswa_id' => $this->mahasiswa->id,
        'tahun_akademik_id' => $this->ta->id,
        'status' => 'pending',
    ]);

    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->post('/krs-khs/pengajuan-krs/bulk-approve');

    $response->assertRedirect();
    expect($krs1->fresh()->status)->toBe('approved');
});
