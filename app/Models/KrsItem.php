<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

#[Fillable([
    'krs_id',
    'mata_kuliah_id',
])]
class KrsItem extends Model
{
    use HasFactory, HasUlids;

    protected $table = 'krs_items';

    /**
     * Get the KRS that this item belongs to.
     */
    public function krs(): BelongsTo
    {
        return $this->belongsTo(Krs::class);
    }

    /**
     * Get the course for this item.
     */
    public function mataKuliah(): BelongsTo
    {
        return $this->belongsTo(MataKuliah::class);
    }
}
