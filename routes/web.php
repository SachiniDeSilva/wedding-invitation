<?php

use App\Http\Controllers\Admin\InviteeController;
use App\Http\Controllers\Admin\MessageSettingsController;
use App\Http\Controllers\Admin\TableController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\RsvpController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', fn () => Inertia::render('Invitation/Show', ['guest' => ['name' => 'Our dearest friends & family', 'seats' => 2], 'wedding' => config('wedding'), 'preview' => true]))->name('home');
Route::get('/invite/{token}', InvitationController::class)->middleware('throttle:120,1')->name('invitation.show');
Route::post('/invite/{token}/rsvp', RsvpController::class)->middleware('throttle:10,1')->name('invitation.rsvp');
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'create'])->name('login');
    Route::post('/login', [AuthController::class, 'store'])->middleware('throttle:20,1');
});
Route::post('/logout', [AuthController::class, 'destroy'])->middleware('auth')->name('logout');
Route::prefix('admin')->name('admin.')->middleware(['auth', 'can:admin'])->group(function () {
    Route::redirect('/', '/admin/invitees');
    Route::get('/tables', TableController::class)->name('tables.index');
    Route::get('/message', [MessageSettingsController::class, 'edit'])->name('message.edit');
    Route::put('/message', [MessageSettingsController::class, 'update'])->name('message.update');
    Route::patch('/invitees/{invitee}/table', [InviteeController::class, 'assignTable'])->name('invitees.table');
    Route::resource('invitees', InviteeController::class)->except('destroy');
    Route::patch('/invitees/{invitee}/toggle', [InviteeController::class, 'toggle'])->name('invitees.toggle');
    Route::post('/invitees/{invitee}/regenerate', [InviteeController::class, 'regenerate'])->name('invitees.regenerate');
});
