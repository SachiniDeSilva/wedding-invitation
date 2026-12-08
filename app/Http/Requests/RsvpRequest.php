<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RsvpRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Send validation errors back to the guest's own invitation; responses send no Referer, so "back" is unreliable.
     */
    protected function getRedirectUrl(): string
    {
        return route('invitation.show', (string) $this->route('token'));
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return ['attending' => ['required', 'boolean'], 'message' => ['nullable', 'string', 'max:1000']];
    }
}
