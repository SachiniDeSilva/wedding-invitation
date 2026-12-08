<?php

namespace App\Http\Requests;

use App\Models\Invitee;
use App\Rules\TableHasRoom;
use App\Services\WhatsAppMessage;
use Illuminate\Foundation\Http\FormRequest;

class InviteeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->is_admin;
    }

    /**
     * Store phone numbers in international form so WhatsApp always reaches the guest.
     */
    protected function prepareForValidation(): void
    {
        if (filled($this->input('phone'))) {
            $this->merge(['phone' => app(WhatsAppMessage::class)->international($this->input('phone')) ?? $this->input('phone')]);
        }
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['phone.regex' => 'Enter a valid mobile number, e.g. 0771234567.'];
    }

    public function rules(): array
    {
        $invitee = $this->route('invitee');
        $seats = (int) ($this->input('seats') ?? ($invitee instanceof Invitee ? $invitee->seats : 1));

        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'regex:/^\+\d{10,15}$/'],
            'seats' => ['sometimes', 'required', 'integer', 'min:1', 'max:20'],
            'table_number' => ['nullable', 'integer', 'min:1', 'max:999', new TableHasRoom($seats, $invitee instanceof Invitee ? $invitee->id : null)],
        ];
    }
}
