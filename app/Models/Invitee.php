<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Invitee extends Model
{
    /**
     * Maximum number of guests (seats) that can be seated at one table.
     */
    public const TABLE_CAPACITY = 10;

    protected $fillable = ['name', 'email', 'phone', 'seats', 'table_number'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean', 'visited_at' => 'datetime', 'visit_count' => 'integer', 'seats' => 'integer', 'table_number' => 'integer', 'attending' => 'boolean', 'responded_at' => 'datetime'];
    }

    public function getRouteKeyName(): string
    {
        return 'token';
    }

    public function getStatusAttribute(): string
    {
        return ! $this->is_active ? 'Inactive' : ($this->visited_at ? 'Viewed' : 'Unopened');
    }

    /**
     * Seats already taken at the given table, optionally ignoring one invitee.
     */
    public static function seatsTakenAtTable(int $tableNumber, ?int $exceptInviteeId = null): int
    {
        return (int) static::query()
            ->where('table_number', $tableNumber)
            ->when($exceptInviteeId, fn ($query) => $query->whereKeyNot($exceptInviteeId))
            ->sum('seats');
    }

    /**
     * Seats taken per assigned table, ordered by table number.
     *
     * @return array<int, int>
     */
    public static function tableOccupancy(): array
    {
        return static::query()
            ->whereNotNull('table_number')
            ->groupBy('table_number')
            ->orderBy('table_number')
            ->selectRaw('table_number, SUM(seats) as taken')
            ->pluck('taken', 'table_number')
            ->map(fn ($taken) => (int) $taken)
            ->all();
    }
}
