<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MessageSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->is_admin;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'template' => ['required', 'string', 'max:2000', 'regex:/\{link\}/'],
            'country_code' => ['required', 'regex:/^[1-9]\d{0,3}$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'template.regex' => 'Include {link} so the guest receives their invitation link.',
            'country_code.regex' => 'Use 1–4 digits without + (e.g. 94 for Sri Lanka).',
        ];
    }
}
