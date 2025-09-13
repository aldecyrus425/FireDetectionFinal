<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class GraphEvent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $sensorID;
    public $reading;

    /**
     * Create a new event instance.
     */
    public function __construct($sensorID, $reading)
    {
        $this->sensorID = $sensorID;
        $this->reading = $reading;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn()
    {
        return new Channel('graph'); // public channel
    }

    public function broadcastAs()
    {
        return 'graph.update'; // custom event name
    }

    public function broadcastWith(): array
    {
        return [
            'sensorID' => $this->sensorID,
            'reading' => $this->reading,
        ];
    }
}
