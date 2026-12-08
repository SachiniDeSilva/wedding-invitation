<?php

namespace App\Http\Controllers;

use App\Http\Requests\RsvpRequest;
use App\Models\Invitee;
use Illuminate\Http\RedirectResponse;

class RsvpController extends Controller
{
    public function __invoke(RsvpRequest $request, string $token): RedirectResponse
    {
        $invitee = strlen($token) === 48 ? Invitee::where('token', $token)->where('is_active', true)->first() : null;
        abort_unless($invitee, 404);

        $invitee->attending = $request->boolean('attending');
        $invitee->rsvp_message = $request->validated('message');
        $invitee->responded_at = now();
        $invitee->save();

        return to_route('invitation.show', $invitee->token)->with('success', $invitee->attending ? 'Thank you! We can’t wait to celebrate with you.' : 'Thank you for letting us know. You’ll be missed!');
    }
}
