<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MapImage extends Model
{
    use HasFactory;

    protected $table = 'map_image'; 

    protected $fillable = [
        'title',
        'file_path',
        'file_name',
        'file_type',
        'file_size',
        'uploaded_by',
    ];

    protected $casts = 
    [
        'is_active' => 'boolean'
    ];

    public function image()
    {
        return $this->belongsTo(User::class, 'uploaded_by', 'id');
    }
}
