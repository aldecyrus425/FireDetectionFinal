<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActiveSensorHistory extends Model
{
    use HasFactory;

    protected $table = 'active_sensor_history';

    protected $fillable = [
        'sensorID',
        'reportID',
        'level',
        'dateTime',
    ];

    public function sensor()
    {
        return $this->belongsTo(Sensor::class, 'sensorID', 'sensorID');
    }

    public function report()
    {
        return $this->belongsTo(SensorReport::class, 'reportID', 'id');
    }
}
