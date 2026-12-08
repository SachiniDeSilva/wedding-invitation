<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AssignTableRequest;
use App\Http\Requests\InviteeRequest;
use App\Models\Invitee;
use App\Services\InvitationService;
use App\Services\WhatsAppMessage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class InviteeController extends Controller
{
    public function __construct(private InvitationService $invitations) {}

    public function index(Request $request)
    {
        $search = mb_substr((string) $request->query('search', ''), 0, 100);

        return Inertia::render('Admin/Index', [
            'invitees' => Invitee::query()->when($search, fn ($q) => $q->where('name', 'like', '%'.$search.'%'))->latest('id')->paginate(12)->withQueryString()->through(fn ($invitee) => $this->invitations->present($invitee)),
            'search' => $search,
            'stats' => ['total' => Invitee::count(), 'viewed' => Invitee::whereNotNull('visited_at')->count(), 'active' => Invitee::where('is_active', true)->count()],
        ]);
    }

    public function create()
    {
        return Inertia::render('Admin/Form', ['tables' => Invitee::tableOccupancy(), 'table_capacity' => Invitee::TABLE_CAPACITY, 'country_code' => app(WhatsAppMessage::class)->countryCode()]);
    }

    public function store(InviteeRequest $request)
    {
        return to_route('admin.invitees.show', $this->invitations->create($request->validated()))->with('success', 'Invitation created successfully');
    }

    public function show(Invitee $invitee)
    {
        return Inertia::render('Admin/Show', ['invitee' => $this->invitations->present($invitee)]);
    }

    public function edit(Invitee $invitee)
    {
        return Inertia::render('Admin/Form', ['invitee' => $this->invitations->present($invitee), 'tables' => Invitee::tableOccupancy(), 'table_capacity' => Invitee::TABLE_CAPACITY, 'country_code' => app(WhatsAppMessage::class)->countryCode()]);
    }

    public function update(InviteeRequest $request, Invitee $invitee)
    {
        $invitee->update($request->validated());

        return to_route('admin.invitees.show', $invitee)->with('success', 'Invitation updated');
    }

    public function assignTable(AssignTableRequest $request, Invitee $invitee): RedirectResponse
    {
        $invitee->table_number = $request->validated('table_number');
        $invitee->save();

        return to_route('admin.tables.index')->with('success', $invitee->table_number ? "{$invitee->name} is now seated at table {$invitee->table_number}." : "{$invitee->name} no longer has a table.");
    }

    public function toggle(Request $request, Invitee $invitee): RedirectResponse
    {
        $invitee->is_active = ! $invitee->is_active;
        $invitee->save();

        $redirect = $request->input('from') === 'list'
            ? to_route('admin.invitees.index', array_filter([
                'page' => $request->integer('page') > 1 ? $request->integer('page') : null,
                'search' => mb_substr((string) $request->input('search', ''), 0, 100) ?: null,
            ]))
            : to_route('admin.invitees.show', $invitee);

        return $redirect->with('success', $invitee->is_active ? 'Invitation activated' : 'Invitation deactivated');
    }

    public function regenerate(Invitee $invitee)
    {
        $invitee->token = $this->invitations->token();
        $invitee->save();

        return to_route('admin.invitees.show', $invitee)->with('success', 'New link created. The previous link no longer works.');
    }
}
