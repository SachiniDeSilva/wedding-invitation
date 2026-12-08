<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invitee;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class TableController extends Controller
{
    /**
     * Show the seating plan: every table with its guests, plus guests not yet seated.
     */
    public function __invoke(): Response
    {
        $invitees = Invitee::query()->orderBy('name')->get(['id', 'name', 'token', 'seats', 'table_number', 'attending', 'is_active']);
        $seated = $invitees->whereNotNull('table_number')->groupBy('table_number');
        $lastTable = (int) $seated->keys()->max();

        $tables = collect(range(1, max($lastTable, 1)))->map(fn (int $number) => [
            'number' => $number,
            'taken' => (int) $seated->get($number, collect())->sum('seats'),
            'guests' => $this->presentGuests($seated->get($number, collect())),
        ])->all();

        return Inertia::render('Admin/Tables', [
            'tables' => $lastTable > 0 ? $tables : [],
            'unassigned' => $this->presentGuests($invitees->whereNull('table_number')),
            'capacity' => Invitee::TABLE_CAPACITY,
        ]);
    }

    /**
     * @param  Collection<int, Invitee>  $guests
     * @return array<int, array{id: int, name: string, seats: int, attending: ?bool, is_active: bool, show_url: string, edit_url: string, table_url: string}>
     */
    private function presentGuests(Collection $guests): array
    {
        return $guests->map(fn (Invitee $guest) => [
            'id' => $guest->id,
            'name' => $guest->name,
            'seats' => $guest->seats,
            'attending' => $guest->attending,
            'is_active' => $guest->is_active,
            'show_url' => route('admin.invitees.show', $guest),
            'edit_url' => route('admin.invitees.edit', $guest),
            'table_url' => route('admin.invitees.table', $guest),
        ])->values()->all();
    }
}
