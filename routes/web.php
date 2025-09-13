<?php

use App\Events\AssignToClassEvent;
use App\Http\Controllers\contactController;
use App\Http\Controllers\dashboardController;
use App\Http\Controllers\mailingConfigurationController;
use App\Http\Controllers\mapImageController;
use App\Http\Controllers\messageController;
use App\Http\Controllers\sensorController;
use App\Http\Controllers\userController;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/test', function () {
    event(new AssignToClassEvent('hello World'));
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('users', function () {
        return Inertia::render('user');
    })->name('users');
    Route::post('submit-user', [userController::class, 'addUser'])->name('submit-user');
    Route::get('fetch-users', [userController::class, 'fetch'])->name('fetch-users');
    Route::put('update-user/{id}', [userController::class, 'updateUser'])->name('update-user');
    Route::delete('delete-user/{id}', [userController::class, 'deleteUser'])-> name('delete-user');

    Route::get('components', function () {
        return Inertia::render('sensors/components');
    })->name('components');
    Route::post('submit-sensor', [sensorController::class, 'addSensor'])->name('submit-sensor');
    Route::get('fetch-sensors', [sensorController::class, 'fetch'])->name('fetch-sensors');
    Route::get('fetch-readings', [sensorController::class, 'fetchReadings'])->name('fetch-readings');
    Route::get('fetch-threshold', [sensorController::class, 'fetchThreshold'])->name('fetch-threshold');
    Route::put('update-threshold', [sensorController::class, 'updateThreshold'])->name('update-threshold');
    Route::get('fetch-dashboards-widgets', [dashboardController::class, 'fetch'])->name('fetch-dashboards-widgets');
    Route::put('update-sensor/{id}', [sensorController::class, 'updateSensor'])->name('update-sensor');
    Route::delete('delete-sensor/{id}', [sensorController::class, 'deleteSensor'])->name('delete-sensor');
    Route::get('fetch-sensors-active', [sensorController::class, 'fetchSensorsActive'])->name('fetch-sensors-active');
    Route::put('sensors.markSafe/{id}', [sensorController::class, 'markSafe'])->name('sensors.markSafe');

    Route::get('readings', function () {
        return Inertia::render('readings');
    })->name('readings');


    Route::get('logs', function () {
        return Inertia::render('logs');
    })->name('logs');
    Route::get('fetch-history', [sensorController::class, 'fetchLogs'])->name('fetch-history');


    Route::get('contact-list', function () {
        return Inertia::render('contacts');
    })->name('contacts');
    Route::post('add-contact', [contactController::class, 'addContact'])->name('add-contact');
    Route::get('get-contacts', [contactController::class, 'fetchContacts'])->name('get-contacts');
    Route::put('update-contact/{id}', [contactController::class, 'updateContact'])->name('update-contact');
    Route::delete('delete-contact/{id}', [contactController::class, 'deleteContact'])->name('delete-contact');

    Route::get('message', function () {
        return Inertia::render('message');
    })->name('message');
    Route::get('get-messages', [messageController:: class, 'getMessages'])->name('get-messages');
    Route::post('add-message', [messageController::class, 'createMessage']) -> name('add-message');
    Route::put('update-message/{id}', [messageController::class, 'updateMessage'])-> name('update-message');
    Route::put('activate-message/{id}', [messageController::class, 'activateMessage'])->name('activate-message');
    Route::get('fetch-messages', [messageController::class, 'fetchMessages'])->name('fetch-messages');
   
    Route::post('sensor/data', [sensorController::class, 'fetch_sensor_data'])
        ->name('fetch.sensor.data');

    Broadcast::channel('public-alert', function() {
        return true;
    });

    Route::post('update-image', [mapImageController::class, 'uploadImage'])->name('image.update');
    Route::get('fetch-image', [mapImageController::class, 'fetchImage'])->name('image.fetch');

    Route::get('outbound-message', function() {
        return Inertia::render('outbound');
    })->name('outboundmessage');

    Route::get('fetch-mailing-keys', [mailingConfigurationController::class, 'fetch'])->name('fetch-mailing-keys');
    Route::post('submit-mailing', [mailingConfigurationController::class, 'insert'])->name('submit-mailing');
    Route::get('test-mailing', [mailingConfigurationController::class, 'testMailing'])->name('test-mailing');
    
});

require __DIR__ . '/settings.php';
require __DIR__ . '/auth.php';
