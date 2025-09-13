<?php

namespace App\Providers;

use App\Models\MailingKeys;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\ServiceProvider;

class MailConfigServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        $mailConfig = mailingKeys::where('isActive', true)->first();

        if ($mailConfig) {
            Config::set('mail.mailers.smtp', [
                'transport'  => $mailConfig->mailer,
                'host'       => $mailConfig->host,
                'port'       => $mailConfig->port,
                'encryption' => 'tls',
                'username'   => $mailConfig->username,
                'password'   => $mailConfig->password,
            ]);

            Config::set('mail.from.address', $mailConfig->username);
            Config::set('mail.from.name', $mailConfig->from_name ?? 'Fire Detection System');
        }
    }
}
