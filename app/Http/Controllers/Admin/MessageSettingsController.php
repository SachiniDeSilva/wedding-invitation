<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\MessageSettingsRequest;
use App\Services\WhatsAppMessage;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class MessageSettingsController extends Controller
{
    public function __construct(private WhatsAppMessage $whatsApp) {}

    public function edit(): Response
    {
        return Inertia::render('Admin/Message', [
            'template' => $this->whatsApp->template(),
            'default_template' => $this->whatsApp->defaultTemplate(),
            'country_code' => $this->whatsApp->countryCode(),
            'placeholders' => WhatsAppMessage::PLACEHOLDERS,
            'update_url' => route('admin.message.update'),
            'sample' => ['name' => 'Mr. & Mrs. Fernando', 'link' => route('invitation.show', str_repeat('x', 12)), 'seats' => 2, 'table' => 4],
        ]);
    }

    public function update(MessageSettingsRequest $request): RedirectResponse
    {
        $this->whatsApp->save($request->validated('template'), $request->validated('country_code'));

        return to_route('admin.message.edit')->with('success', 'WhatsApp message saved');
    }
}
