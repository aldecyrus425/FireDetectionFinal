<?php

namespace App\Http\Controllers;

use App\Models\Contacts;
use App\Models\MailingKeys;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class mailingConfigurationController extends Controller
{
    public function insert(Request $request)
    {
        $request->validate([
            'smsToken'    => 'nullable|string|max:255',
            'mailer'   => 'required|string|max:255',
            'host'     => 'required|string|max:255',
            'port'     => 'required|numeric',
            'username' => 'required|string|max:255',
            'password' => 'required|string|max:255',
        ]);

        MailingKeys::where('isActive', true)->update(['isActive' => false]);

        $data = $request->all();

        MailingKeys::create($data);

        return redirect()->back()->with('success', 'Mailing updated successfully!');
    }

    public function fetch()
    {
        $mailingKey = mailingKeys::where('isActive', 1)->first();

        if ($mailingKey) {
            return response()->json($mailingKey);
        }

        return response()->json(['message' => 'No active mailing key found'], 404);
    }

    public function testMailing()
    {
        try {
            $contacts = $this->getContacts();

            foreach ($contacts as $contact) {
                if (!empty($contact->email)) {
                    Mail::raw('This is a test email from your mailing configuration.', function ($message) use ($contact) {
                        $message->to($contact->email)
                            ->from(config('mail.from.address'), config('mail.from.name'))
                            ->subject('Test Mailing');
                    });
                }
            }

            return response()->json(['success' => true, 'message' => 'Test emails sent successfully!']);
        } catch (\Exception $e) {
            return response()->json(['error' => true, 'message' => $e->getMessage()], 500);
        }
    }

    private function getContacts()
    {
        return contacts::whereNotNull('email')->get();
    }
}
