<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class messages extends Model
{
    use HasFactory;

    protected $table = 'messages';

    protected $fillable = [
        'recipientID',
        'messageID',
        'historyID',
        'status',
    ];

    public function Recipient()
    {
        return $this->belongsTo(Contacts::class, 'recipientID', 'id');
    }

    public function Template()
    {
        return $this->belongsTo(Message::class, 'messageID', 'id');
    }

    public function History()
    {
        return $this->belongsTo(ActiveSensorHistory::class, 'historyID', 'id');
    }

    
}
