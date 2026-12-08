<?php

use App\Services\WhatsAppMessage;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Store existing phone numbers in international form (e.g. 0771234567 → +94771234567).
     * Numbers that cannot be understood are left unchanged.
     */
    public function up(): void
    {
        $whatsApp = app(WhatsAppMessage::class);

        DB::table('invitees')->whereNotNull('phone')->where('phone', '!=', '')->orderBy('id')->each(function (object $invitee) use ($whatsApp) {
            $international = $whatsApp->international($invitee->phone);
            if ($international && $international !== $invitee->phone) {
                DB::table('invitees')->where('id', $invitee->id)->update(['phone' => $international]);
            }
        });
    }

    public function down(): void
    {
        //
    }
};
