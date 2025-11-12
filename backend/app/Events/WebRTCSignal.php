<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class WebRTCSignal implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $interview_id;
    public $from;
    public $to;
    public $data;

    /**
     * Create a new event instance.
     *
     * @param  int  $interview_id
     * @param  int  $from
     * @param  int  $to
     * @param  mixed  $data
     * @return void
     */
    public function __construct($interview_id, $from, $to, $data)
    {
        $this->interview_id = $interview_id;
        $this->from = $from;
        $this->to = $to;
        $this->data = [
            'from' => $from,
            'data' => $data
        ];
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

