<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            // drop old columns
            $table->dropColumn(['success', 'failed']);

            // add new column
            $table->string('status')->after('messageID'); 
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            // rollback: add back the dropped columns
            $table->integer('success')->nullable();
            $table->integer('failed')->nullable();

            // remove the new column
            $table->dropColumn('status');
        });
    }
};
