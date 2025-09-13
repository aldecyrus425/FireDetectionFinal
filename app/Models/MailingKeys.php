<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class mailingKeys extends Model
{
    use HasFactory;

    protected $table = 'mailing_keys';

    protected $fillable = [
        'smsToken',
        'mailer',
        'host',
        'port',
        'username',
        'password',
        'isActive',
    ];

    protected $casts = [
        'isActive' => 'boolean',
    ];
}
