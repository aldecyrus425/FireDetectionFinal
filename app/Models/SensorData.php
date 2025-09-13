<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SensorData extends Model
{
    use HasFactory;

    protected $table = 'sensor_data';
    protected $fillable = [
        'sensorID',
        'lpg_value',
        'co_value',
        'smoke_value',
        'fire_value',
        'time',
        'date'
    ];

    protected $casts = [
        'lpg_value' => 'float',
        'co_value' => 'float',
        'smoke_value' => 'float',
        'fire_value' => 'float',
        'time' => 'string',
    ];

    public function Sensor()
    {
        return $this->belongsTo(Sensor::class, 'sensorID', 'sensorID');
    }

    
}
