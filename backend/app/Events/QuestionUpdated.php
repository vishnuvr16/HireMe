<?php

namespace App\Events;

use App\Models\CodingQuestion;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class QuestionUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $interview_id;
    public $question;

    /**
     * Create a new event instance.
     *
     * @param  int  $interview_id
     * @param  \App\Models\CodingQuestion  $question
     * @return void
     */
    public function __construct($interview_id, CodingQuestion $question)
    {
        $this->interview_id = $interview_id;
        $this->question = $question;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return \Illuminate\Broadcasting\Channel|array
     */
    public function broadcastOn()
    {
        return new PrivateChannel('interview.' . $this->interview_id);
    }
}

