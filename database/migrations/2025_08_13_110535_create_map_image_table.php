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
        Schema::create('map_image', function (Blueprint $table) {
            $table->id();
            $table->string('title')->nullable(); // Optional: name or label of the map
            $table->string('file_path');         // Storage path for the image file
            $table->string('file_name')->nullable(); // Original file name (optional)
            $table->string('file_type')->nullable(); // MIME type (image/png, etc.)
            $table->integer('file_size')->nullable(); // Size in KB or bytes
            $table->boolean('is_active')->default(true);
            $table->unsignedBigInteger('uploaded_by')->nullable(); //this is the UserID, on who is the uploader of the current image or image
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('map_image');
    }
};
