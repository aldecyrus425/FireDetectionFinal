<?php

namespace App\Http\Controllers;

use App\Events\AssignToClassEvent;
use App\Events\GraphEvent;
use App\Events\ReadingEvent;
use App\Mail\AlertMail;
use App\Models\ActiveSensorHistory;
use App\Models\Contacts;
use App\Models\MailingKeys;
use App\Models\Message;
use App\Models\Messages;
use App\Models\Sensor;
use App\Models\SensorData;
use App\Models\SensorReport;
use App\Models\SensorThresholds;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Nette\Schema\Elements\Structure;
use Predis\Command\Redis\Json\JSONDEL;
use Illuminate\Validation\ValidationException;

use function Laravel\Prompts\error;

class sensorController extends Controller
{

    public function addSensor(Request $request)
    {
        $request->validate([
            'sensor_name' => 'required|string',
            'sensor_location' => 'required|string',
            'token' => 'required|string|max:255',
            'x_axis' => 'required|string',
            'y_axis' => 'required|string',
        ]);

        if (Sensor::where('token', $request->token)->exists()) {
            return redirect()->back()->withErrors([
                'token' => 'Sensor is already registered.'
            ])->withInput();
        }

        $data = $request->all();

        $data['status'] = 'Offline';
        $data['isAlert'] = 0;

        Sensor::create($data);

        return redirect()->back()->with('success', 'Sensor added successfully.');
    }
    public function fetch()
    {
        return Sensor::all();
    }
    public function fetchReadings()
    {
        $readings = SensorData::with('sensor') // eager load sensor data
            ->orderBy('id', 'desc') // newest first
            ->limit(100)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'sensor_name' => $item->sensor->sensor_name ?? 'N/A',
                    'sensor_location' => $item->sensor->sensor_location ?? 'N/A',
                    'lpg_value' => $item->lpg_value,
                    'co_value' => $item->co_value,
                    'smoke_value' => $item->smoke_value,
                    'fire_value' => $item->fire_value,
                    'date' => $item->date . ' ' . $item->time,
                ];
            });

        return response()->json($readings);
    }

    public function fetchThreshold()
    {
        return sensorThresholds::find(1);
    }

    public function updateThreshold(Request $request)
    {
        $request->validate([
            'co_value' => 'required|numeric|min:0',
            'lpg_value' => 'required|numeric|min:0',
            'smoke_value' => 'required|numeric|min:0',
            'fire_value' => 'required|numeric|min:0',
        ]);

        $threshold = sensorThresholds::find(1);

        if (!$threshold) {
            return redirect()->back()->with('message', 'Threshold not found.');
        }

        $threshold->update([
            'co_value' => $request->co_value,
            'lpg_value' => $request->lpg_value,
            'smoke_value' => $request->smoke_value,
            'fire_value' => $request->fire_value,
        ]);

        return redirect()->back()->with('success', 'Threshold updated successfully.');
    }

    public function fetch_sensor_data()
    {
        $sensors = Sensor::with(['readings' => function ($query) {
            $query->orderBy('id', 'asc');
        }])->get();

        $result = $sensors->map(function ($sensor) {
            return [
                'sensorID' => $sensor->sensorID,
                'sensor_name' => $sensor->sensor_name,
                'isAlert' => $sensor->isAlert,
                'readings' => $sensor->readings->map(function ($reading) {
                    return [
                        'time' => $reading->time,
                        'lpg_value' => $reading->lpg_value,
                        'co_value' => $reading->co_value,
                        'smoke_value' => $reading->smoke_value,
                        'fire_value' => $reading->fire_value,
                    ];
                }),
            ];
        });

        return response()->json($result);
    }

    public function updateSensor(Request $request, $sensorID)
    {
        $request->validate([
            'sensor_name' => 'required|string',
            'sensor_location' => 'required|string',
            'token' => 'required|string|max:255',
            'x_axis' => 'required|string',
            'y_axis' => 'required|string',
        ]);

        $sensor = Sensor::findOrFail($sensorID);

        if ($sensor->token !== $request->token && Sensor::where('token', $request->token)->exists()) {
            throw ValidationException::withMessages([
                'token' => ['The token has already been taken.']
            ]);
        }

        $sensor->sensor_name = $request->sensor_name;
        $sensor->sensor_location = $request->sensor_location;
        $sensor->token = $request->token;
        $sensor->x_axis = $request->x_axis;
        $sensor->y_axis = $request->y_axis;

        $sensor->save();

        return redirect()->back()->with('success', 'Sensor updated successfully!');
    }

    public function deleteSensor($sensorID)
    {
        $sensor = Sensor::find($sensorID);

        if (!$sensor) {
            throw ValidationException::withMessages([
                'sensor' => ['Sensor not found!']
            ]);
        }

        $sensor->delete();

        return redirect()->back()->with('success', 'Sensor delete successfully!');
    }

    public function heartbeat(Request $request)
    {
        $sensor = $this->getSensorByToken($request->input('token'));

        if (!$sensor) {
            return response()->json(['error' => false, 'message' => 'Sensor not found'], 404);
        }

        $this->updateSensorStatus($sensor); //Update to online
        $this->storeSensorData($sensor, $request); //Stores the sensor Data

        $newReading = [
            'time' => now()->format('H:i:s'),
            'lpg_value' => $request->input('LPG'),
            'co_value' => $request->input('CO'),
            'smoke_value' => $request->input('Smoke'),
            'fire_value' => $request->input('Fire'),
        ];


        event(new GraphEvent($sensor->sensorID, $newReading));
        
        $level = $this->determineAlertLevel($request);
        $coordinate = $this->Coordinates($sensor, $level);

        if ($level !== 'Neutral') {
            $this->sendAlertEmails($sensor, $level, $request);
            event(new AssignToClassEvent());
        } else {
            $this->resetAlertStatus($sensor);
        }

        return response()->json([
            'success' => true,
            'message' => 'Heartbeat and readings saved',
            'Object' => $coordinate
        ]);

        // Request Structure "POST"
        // URL = "http://127.0.0.1:8000/api/sensor/heartbeat"
        // Body: JSON
        // {
        //     "LPG" : 27.3,
        //     "CO" : 55,
        //     "Smoke" : 3.7,
        //     "Fire" : 0,
        //     "token" : "192.168.211.253"
        // }
    }

    private function getSensorByToken($token)
    {
        return Sensor::where('token', $token)->first();
    }

    private function updateSensorStatus($sensor)
    {
        $sensor->update([
            'last_seen' => now(),
            'status' => 'Online',
        ]);
    }

    private function storeSensorData($sensor, $request)
    {
        // Create new reading
        $reading = sensorData::create([
            'sensorID'   => $sensor->sensorID,
            'lpg_value'  => $request->input('LPG'),
            'co_value'   => $request->input('CO'),
            'smoke_value' => $request->input('Smoke'),
            'fire_value' => $request->input('Fire'),
            'time'       => now()->format('H:i:s'),
            'date'       => now()->format('Y-m-d'),
        ]);

        $readingEvent = [
            'id' => $reading->id,
            'lpg_value' => $request->input('LPG'),
            'co_value'   => $request->input('CO'),
            'smoke_value' => $request->input('Smoke'),
            'fire_value' => $request->input('Fire'),
            'sensor_name' => $sensor->sensor_name,
            'sensor_location' => $sensor->sensor_location
        ];

        // Count total records
        $count = sensorData::where('sensorID', $sensor->sensorID)->count();

        // Delete oldest if more than 100
        if ($count > 50) {
            $toDelete = $count - 50;

            sensorData::where('sensorID', $sensor->sensorID)
                ->orderBy('created_at', 'asc') // delete oldest first
                ->limit($toDelete)
                ->delete();
        }

        event( new ReadingEvent($readingEvent));
    }

    private function determineAlertLevel($request)
    {
        $threshold = sensorThresholds::find(1);
        $LPG = $request->input('LPG');
        $CO = $request->input('CO');
        $Smoke = $request->input('Smoke');
        $Fire = $request->input('Fire');

        if ($LPG > ($threshold->lpg_value + 500) || $CO > ($threshold->co_value + 500) || $Smoke > ($threshold->smoke_value + 500) || $Fire == 1) {
            return "High";
        } elseif ($LPG > ($threshold->lpg_value + 200) || $CO > ($threshold->co_value + 200) || $Smoke > ($threshold->smoke_value + 200)) {
            return "Moderate";
        } elseif ($LPG >= $threshold->lpg_value || $CO >= $threshold->co_value || $Smoke >= $threshold->smoke_value) {
            return "Low";
        }

        return "Neutral";
    }

    private function Coordinates($sensor, $level)
    {
        $coordinate = [
            'sensor' => $sensor->sensor_name,
            'top' => (float) $sensor->x_axis,
            'left' => (float) $sensor->y_axis,
            'level' => $level
        ];

        return $coordinate;
    }

    private function sendAlertEmails($sensor, $level, $request)
    {
        if ($this->isDuplicateAlert($sensor, $level)) {
            return;
        }

        $priorityContacts = $this->getContactsByLevel($level);

        $this->activateAlertStatus($sensor);

        $report = $this->storeSensorReport($sensor, $request);

        $this->storeActiveHistory($sensor, $report->id, $level);

        $customMessage = $this->getAlertMessageByLevel($level);

        $this->emailContacts($priorityContacts, $sensor, $level, $request, $customMessage);
    }

    private function activateAlertStatus($sensor)
    {
        if ($sensor->isAlert === false) {
            $sensor->update(['isAlert' => true]);
        }
    }

    private function resetAlertStatus($sensor)
    {
        if ($sensor->isAlert === true) {
            $sensor->update(['isAlert' => false]);
        }
    }

    private function isDuplicateAlert($sensor, $level)
    {
        $recentHistory = activeSensorHistory::where('sensorID', $sensor->sensorID)
            ->where('dateTime', '>=', now()->subMinutes(5))
            ->latest('dateTime')
            ->first();

        return $recentHistory && $recentHistory->level === $level;
    }

    private function getContactsByLevel($level)
    {
        if ($level === "High") {
            return contacts::whereNotNull('email')->get();
        }

        if ($level === "Moderate") {
            return contacts::whereNotNull('email')
                ->whereIn('priority_level', ['Moderate', 'Low'])
                ->get();
        }

        // Low level
        return contacts::whereNotNull('email')
            ->where('priority_level', 'Low')
            ->get();
    }

    private function storeSensorReport($sensor, $request)
    {
        return sensorReport::create([
            'sensorID'    => $sensor->sensorID,
            'lpg_value'   => $request->input('LPG'),
            'co_value'    => $request->input('CO'),
            'smoke_value' => $request->input('Smoke'),
            'fire_value'  => $request->input('Fire'),
            'date'        => now()->format('Y-m-d'),
            'time'        => now()->format('H:i:s'),
        ]);
    }

    private function storeActiveHistory($sensor, $reportId, $level)
    {
        activeSensorHistory::create([
            'sensorID' => $sensor->sensorID,
            'reportID' => $reportId,
            'level'    => $level,
            'dateTime' => now(),
        ]);
    }

    private function getAlertMessageByLevel($level)
    {
        $activeMessage = message::where('isActive', true)
            ->where('priority', $level)
            ->first();

        return $activeMessage
            ? $activeMessage->content
            : 'Please take immediate action and investigate the situation.';
    }

    private function emailContacts($contacts, $sensor, $level, $request, $message)
    {
        foreach ($contacts as $contact) {
            Mail::to($contact->email)->send(
                new AlertMail(
                    $sensor->sensor_name,
                    $level,
                    $request->input('LPG'),
                    $request->input('CO'),
                    $request->input('Smoke'),
                    $request->input('Fire'),
                    $message
                )
            );

            if (!empty($contact->phone)) {
                $this->sendSms($contact->phone, $message, $sensor, $level);
            }
        }
    }

    private function sendSms($phone, $message, $sensor, $level)
    {
        $url = "https://www.traccar.org/sms";

        $activeKey = mailingKeys::where('isActive', true)->first();

        if ($activeKey) {
            $token = $activeKey->smsToken;
        }

        $customMessage = "⚠️ Warning Alert: Sensor " . ($sensor->sensor_name ?? 'Unknown') . " triggered (" . ($level ?? 'N/A') . ")\n\n" . $message;

        $response = Http::withHeaders([
            'Authorization' => $token,
            'Content-Type' => 'application/json',
        ])->post($url, [
            'to' => $phone,
            'message' => $customMessage,
        ]);

        $this->saveOutboundMessage($phone, $level, $response->successful(), $response);

        return $response->json();
    }

    private function saveOutboundMessage($phone, $level, $isSuccess, $response)
    {
        $recipient = contacts::where('phone', $phone)->first();
        if ($level === "Moderate") {
            $level = "Medium";
        }

        $msgTemplate = message::where('priority', $level)->first();

        if (!$msgTemplate) {
            // Option 1: throw an error early with context
            throw new \Exception("No message template found. Content: " . $level);

            // Option 2: fallback to default template
            // $msgTemplate = message::first(); 
        }

        $history = activeSensorHistory::latest()->first();

        messages::create([
            'recipientID' => $recipient ? $recipient->id : null,
            'messageID'   => $msgTemplate ? $msgTemplate->id : null,
            'historyID'   => $history ? $history->id : null,
            'status'      => $isSuccess ? 'Sent' : 'Failed',
        ]);

        return $response->json();
    }

    public function fetchLogs()
    {
        $history = activeSensorHistory::with(['sensor', 'report'])
            ->latest('dateTime')
            ->get()
            ->map(function ($h) {
                return [
                    'sensorID'       => $h->sensorID,
                    'sensor_name'    => $h->sensor->sensor_name ?? null,
                    'sensor_location' => $h->sensor->sensor_location ?? null,
                    'lpg_value'      => $h->report->lpg_value ?? null,
                    'co_value'       => $h->report->co_value ?? null,
                    'smoke_value'    => $h->report->smoke_value ?? null,
                    'fire_value'     => $h->report->fire_value ?? null,
                    'dateTime'       => $h->dateTime,
                    'level'          => $h->level,
                ];
            });

        return response()->json($history);
    }

    public function fetchSensorsActive()
    {
        $sensors = Sensor::where('isAlert', true)
            ->with(['LatestHistory'])
            ->get()
            ->map(function ($sensor) {
                return [
                    'sensor' => $sensor->sensor_name,
                    'top'    => $sensor->y_axis,
                    'left'   => $sensor->x_axis,
                    'level'  => $sensor->latestHistory?->level ?? 'Unknown',
                ];
            });

        return response()->json($sensors);
    }

    public function markSafe($sensorID)
    {
        $sensor = Sensor::find($sensorID);

        if (!$sensor) {
            return response()->json(['error' => 'Sensor not found'], 404);
        }

        $sensor->isAlert = false;
        $sensor->save();

        return redirect()->back()->with('success', 'Sensor mark safe successfully!');
    }
}
