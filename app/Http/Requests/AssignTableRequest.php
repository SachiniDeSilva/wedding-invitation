<?php

namespace App\Http\Requests;

use App\Models\Invitee;
use App\Rules\TableHasRoom;
use Illuminate\Foundation\Http\FormRequest;

class AssignTableRequest extends FormRequest
{
    /**
     * Return to the seating plan on failure; responses send no Referer, so "back" is unreliable.
     */
    protected $redirectRoute = 'admin.tables.index';

    public function authorize(): bool
    {
        return (bool) $this->user()?->is_admin;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        /** @var Invitee $invitee */
        $invitee = $this->route('invitee');

        return [
            'table_number' => ['present', 'nullable', 'integer', 'min:1', 'max:999', new TableHasRoom($invitee->seats, $invitee->id)],
        ];
    }
}
