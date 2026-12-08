<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invitees', function (Blueprint $table) {
            $table->unsignedTinyInteger('seats')->default(1)->after('phone');
            $table->boolean('attending')->nullable()->after('seats');
            $table->text('rsvp_message')->nullable()->after('attending');
            $table->timestamp('responded_at')->nullable()->after('rsvp_message');
        });
    }

    public function down(): void
    {
        Schema::table('invitees', function (Blueprint $table) {
            $table->dropColumn(['seats', 'attending', 'rsvp_message', 'responded_at']);
        });
    }
};
