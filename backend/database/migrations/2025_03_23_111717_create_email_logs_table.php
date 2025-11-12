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
        Schema::create('email_logs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('recipient_id');
            $table->string('recipient_email');
            $table->string('subject');
            $table->text('content');
            $table->enum('status', ['sent', 'failed']);
            $table->text('error_message')->nullable();
            $table->dateTime('sent_at');
            
            // Indexes
            $table->index('recipient_id');
            $table->index('status');
            $table->index('sent_at');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('email_logs');
    }
};
