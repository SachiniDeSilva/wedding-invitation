<?php

namespace App\Rules;

use App\Models\Invitee;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Translation\PotentiallyTranslatedString;

class TableHasRoom implements ValidationRule
{
    /**
     * @param  int  $seats  Seats the invitee needs at the table.
     * @param  int|null  $exceptInviteeId  Invitee whose current seats should not count (when editing or moving).
     */
    public function __construct(private int $seats, private ?int $exceptInviteeId = null) {}

    /**
     * Ensure the chosen table does not exceed its guest capacity.
     *
     * @param  Closure(string, ?string=): PotentiallyTranslatedString  $fail
     */
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $taken = Invitee::seatsTakenAtTable((int) $value, $this->exceptInviteeId);

        if ($taken + $this->seats > Invitee::TABLE_CAPACITY) {
            $available = max(0, Invitee::TABLE_CAPACITY - $taken);
            $fail("Table {$value} only has {$available} of ".Invitee::TABLE_CAPACITY.' seats left.');
        }
    }
}
