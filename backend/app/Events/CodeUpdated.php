<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CodeUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $interview_id;
    public $user_id;
    public $code;
    public $language;

    /**
     * Create a new event instance.
     *
     * @param  int  $interview_id
     * @param  int  $user_id
     * @param  string  $code
     * @param  string  $language
     * @return void
     */
    public function __construct($interview_id, $user_id, $code, $language)
    {
        $this->interview_id = $interview_id;
        $this->user_id = $user_id;
        $this->code = $code;
        $this->language = $language;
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

