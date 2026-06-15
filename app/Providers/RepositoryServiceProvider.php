<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Repositories\Interfaces\MahasiswaRepositoryInterface;
use App\Repositories\MahasiswaRepository;
use App\Repositories\Interfaces\DosenRepositoryInterface;
use App\Repositories\DosenRepository;
use App\Repositories\Interfaces\RoleRepositoryInterface;
use App\Repositories\RoleRepository;
use App\Repositories\Interfaces\ProdiRepositoryInterface;
use App\Repositories\ProdiRepository;
use App\Repositories\Interfaces\MataKuliahRepositoryInterface;
use App\Repositories\MataKuliahRepository;
use App\Repositories\Interfaces\FakultasRepositoryInterface;
use App\Repositories\FakultasRepository;

class RepositoryServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(MahasiswaRepositoryInterface::class, MahasiswaRepository::class);
        $this->app->bind(DosenRepositoryInterface::class, DosenRepository::class);
        $this->app->bind(RoleRepositoryInterface::class, RoleRepository::class);
        $this->app->bind(ProdiRepositoryInterface::class, ProdiRepository::class);
        $this->app->bind(MataKuliahRepositoryInterface::class, MataKuliahRepository::class);
        $this->app->bind(FakultasRepositoryInterface::class, FakultasRepository::class);
        $this->app->bind(\App\Repositories\Interfaces\KrsRepositoryInterface::class, \App\Repositories\KrsRepository::class);
        $this->app->bind(\App\Repositories\Interfaces\KalenderAkademikRepositoryInterface::class, \App\Repositories\KalenderAkademikRepository::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
