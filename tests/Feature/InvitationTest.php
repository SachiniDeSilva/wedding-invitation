<?php

namespace Tests\Feature;

use App\Models\Invitee;
use App\Models\User;
use App\Services\InvitationService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class InvitationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        Cache::flush();
    }

    private function admin(): User
    {
        $user = User::factory()->create();
        $user->is_admin = true;
        $user->save();

        return $user;
    }

    private function invite(string $name = 'Mr. & Mrs. Fernando'): Invitee
    {
        return app(InvitationService::class)->create(['name' => $name, 'email' => 'private@example.com', 'phone' => '12345']);
    }

    public function test_management_requires_an_authenticated_admin(): void
    {
        $invitee = $this->invite();
        $this->get(route('admin.invitees.index'))->assertRedirect(route('login'));
        $this->post(route('admin.invitees.store'), ['name' => 'Guest'])->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create())->get(route('admin.invitees.index'))->assertForbidden();
        $this->patch(route('admin.invitees.toggle', $invitee))->assertForbidden();
        $this->post(route('admin.invitees.regenerate', $invitee))->assertForbidden();
        $this->put(route('admin.invitees.update', $invitee), ['name' => 'Changed'])->assertForbidden();
    }

    public function test_admin_creates_validated_unique_secure_links(): void
    {
        $this->actingAs($this->admin())->post(route('admin.invitees.store'), ['name' => 'First guest', 'is_active' => false, 'token' => 'predictable'])->assertRedirect();
        $this->post(route('admin.invitees.store'), ['name' => 'Second guest'])->assertRedirect();
        $guests = Invitee::all();
        $this->assertCount(2, $guests);
        $this->assertNotEquals($guests[0]->token, $guests[1]->token);
        $this->assertMatchesRegularExpression('/^[A-Za-z0-9]{48}$/', $guests[0]->token);
        $this->assertTrue($guests[0]->is_active);
        $this->post(route('admin.invitees.store'), ['name' => '', 'email' => 'invalid'])->assertSessionHasErrors(['name', 'email']);
    }

    public function test_each_link_shows_only_its_guests_public_information(): void
    {
        foreach (['Fernando Family', 'Perera Family'] as $name) {
            $invitee = $this->invite($name);
            $this->get(route('invitation.show', $invitee->token))->assertOk()->assertHeader('Referrer-Policy', 'no-referrer')
                ->assertInertia(fn (Assert $page) => $page->component('Invitation/Show')->where('guest.name', $name)->missing('guest.email')->missing('guest.phone')->missing('guest.id')->missing('guest.token'));
        }
    }

    public function test_invalid_and_inactive_invitations_have_styled_errors_and_no_visits(): void
    {
        $this->get('/invite/not-a-token')->assertNotFound()->assertInertia(fn (Assert $page) => $page->component('Invitation/Unavailable')->where('inactive', false));
        $invitee = $this->invite();
        $invitee->is_active = false;
        $invitee->save();
        $this->get(route('invitation.show', $invitee->token))->assertNotFound()->assertInertia(fn (Assert $page) => $page->where('inactive', true)->missing('guest'));
        $this->assertEquals(0, $invitee->fresh()->visit_count);
    }

    public function test_visits_are_throttled_for_thirty_minutes(): void
    {
        $invitee = $this->invite();
        $url = route('invitation.show', $invitee->token);
        $this->get($url)->assertOk();
        $this->withCookie(config('session.cookie'), session()->getId())->get($url)->assertOk();
        $this->assertEquals(1, $invitee->fresh()->visit_count);
        $this->assertNotNull($invitee->fresh()->visited_at);
        $this->travel(31)->minutes();
        $this->get($url)->assertOk();
        $this->assertEquals(2, $invitee->fresh()->visit_count);
    }

    public function test_prefetch_and_head_do_not_count_as_visits(): void
    {
        $invitee = $this->invite();
        $url = route('invitation.show', $invitee->token);
        $this->get($url, ['Purpose' => 'prefetch'])->assertOk();
        $this->head($url)->assertOk();
        $this->assertEquals(0, $invitee->fresh()->visit_count);
    }

    public function test_admin_can_edit_toggle_and_rotate_a_link(): void
    {
        $invitee = $this->invite();
        $old = $invitee->token;
        $this->actingAs($this->admin())->put(route('admin.invitees.update', $invitee), ['name' => 'Updated name'])->assertRedirect();
        $this->assertEquals('Updated name', $invitee->fresh()->name);
        $this->get(route('invitation.show', $invitee->token))->assertOk();
        $this->patch(route('admin.invitees.toggle', $invitee))->assertRedirect(route('admin.invitees.show', $invitee));
        $this->assertFalse($invitee->fresh()->is_active);
        $this->patch(route('admin.invitees.toggle', $invitee), ['from' => 'list', 'page' => 2, 'search' => 'Fer'])->assertRedirect(route('admin.invitees.index', ['page' => 2, 'search' => 'Fer']));
        $this->post(route('admin.invitees.regenerate', $invitee))->assertRedirect();
        $this->assertNotEquals($old, $invitee->fresh()->token);
        $this->get(route('invitation.show', $old))->assertNotFound();
        $this->get(route('invitation.show', $invitee->fresh()->token))->assertOk();
    }

    public function test_invitation_shows_reserved_seats_and_guest_can_rsvp(): void
    {
        $invitee = $this->invite();
        $invitee->seats = 3;
        $invitee->save();
        $this->get(route('invitation.show', $invitee->token))
            ->assertInertia(fn (Assert $page) => $page->where('guest.seats', 3)->where('guest.attending', null)->where('rsvp_url', route('invitation.rsvp', $invitee->token)));

        $this->post(route('invitation.rsvp', $invitee->token), ['attending' => true, 'message' => 'Congratulations!', 'seats' => 10])->assertRedirect(route('invitation.show', $invitee->token))->assertSessionHas('success');
        $invitee->refresh();
        $this->assertTrue($invitee->attending);
        $this->assertSame('Congratulations!', $invitee->rsvp_message);
        $this->assertSame(3, $invitee->seats);
        $this->assertNotNull($invitee->responded_at);

        $this->post(route('invitation.rsvp', $invitee->token), ['attending' => false])->assertRedirect();
        $this->assertFalse($invitee->fresh()->attending);
    }

    public function test_rsvp_rejects_invalid_or_inactive_invitations(): void
    {
        $invitee = $this->invite();
        $this->get(route('home'))->assertOk();
        $this->post(route('invitation.rsvp', $invitee->token), ['message' => 'Hi'])->assertRedirect(route('invitation.show', $invitee->token))->assertSessionHasErrors('attending');
        $this->post(route('invitation.rsvp', str_repeat('a', 48)), ['attending' => true])->assertNotFound();
        $invitee->is_active = false;
        $invitee->save();
        $this->post(route('invitation.rsvp', $invitee->token), ['attending' => true])->assertNotFound();
        $this->assertNull($invitee->fresh()->attending);
    }

    public function test_admin_sets_seat_count(): void
    {
        $invitee = $this->invite();
        $this->actingAs($this->admin())->put(route('admin.invitees.update', $invitee), ['name' => 'Guest', 'seats' => 4])->assertRedirect();
        $this->assertSame(4, $invitee->fresh()->seats);
        $this->put(route('admin.invitees.update', $invitee), ['name' => 'Guest', 'seats' => 0])->assertSessionHasErrors('seats');
    }

    public function test_admin_assigns_table_number_shown_to_guest(): void
    {
        $invitee = $this->invite();
        $this->actingAs($this->admin())->put(route('admin.invitees.update', $invitee), ['name' => 'Guest', 'seats' => 4, 'table_number' => 7])->assertRedirect()->assertSessionHasNoErrors();
        $this->assertSame(7, $invitee->fresh()->table_number);
        $this->get(route('invitation.show', $invitee->token))->assertInertia(fn (Assert $page) => $page->where('guest.table_number', 7));

        $this->put(route('admin.invitees.update', $invitee), ['name' => 'Guest', 'table_number' => null])->assertSessionHasNoErrors();
        $this->assertNull($invitee->fresh()->table_number);
    }

    public function test_a_table_cannot_seat_more_than_ten_guests(): void
    {
        $this->actingAs($this->admin())->post(route('admin.invitees.store'), ['name' => 'Family A', 'seats' => 6, 'table_number' => 3])->assertSessionHasNoErrors();
        $this->post(route('admin.invitees.store'), ['name' => 'Family B', 'seats' => 4, 'table_number' => 3])->assertSessionHasNoErrors();
        $this->post(route('admin.invitees.store'), ['name' => 'Family C', 'seats' => 1, 'table_number' => 3])->assertSessionHasErrors('table_number');
        $this->assertSame(10, Invitee::seatsTakenAtTable(3));

        $familyA = Invitee::where('name', 'Family A')->first();
        $this->put(route('admin.invitees.update', $familyA), ['name' => 'Family A', 'seats' => 6, 'table_number' => 3])->assertSessionHasNoErrors();
        $this->put(route('admin.invitees.update', $familyA), ['name' => 'Family A', 'seats' => 7, 'table_number' => 3])->assertSessionHasErrors('table_number');
        $this->assertSame(6, $familyA->fresh()->seats);
    }

    public function test_seating_plan_groups_guests_by_table(): void
    {
        $this->get(route('admin.tables.index'))->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create())->get(route('admin.tables.index'))->assertForbidden();

        $service = app(InvitationService::class);
        $service->create(['name' => 'Family A', 'seats' => 4, 'table_number' => 3]);
        $service->create(['name' => 'Family B', 'seats' => 2, 'table_number' => 3]);
        $service->create(['name' => 'Family C', 'seats' => 5]);

        $this->actingAs($this->admin())->get(route('admin.tables.index'))->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Admin/Tables')
                ->where('capacity', 10)
                ->has('tables', 3)
                ->where('tables.0.taken', 0)
                ->where('tables.2.number', 3)
                ->where('tables.2.taken', 6)
                ->has('tables.2.guests', 2)
                ->missing('tables.2.guests.0.token')
                ->has('unassigned', 1)
                ->where('unassigned.0.name', 'Family C'));
    }

    public function test_admin_seats_moves_and_unseats_a_guest_from_the_seating_plan(): void
    {
        $service = app(InvitationService::class);
        $guest = $service->create(['name' => 'Family A', 'seats' => 4]);
        $service->create(['name' => 'Family B', 'seats' => 8, 'table_number' => 2]);

        $this->patch(route('admin.invitees.table', $guest), ['table_number' => 1])->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create())->patch(route('admin.invitees.table', $guest), ['table_number' => 1])->assertForbidden();

        $this->actingAs($this->admin())->get(route('invitation.show', $guest->token))->assertOk();
        $this->patch(route('admin.invitees.table', $guest), ['table_number' => 1])->assertRedirect(route('admin.tables.index'))->assertSessionHasNoErrors();
        $this->assertSame(1, $guest->fresh()->table_number);

        $this->patch(route('admin.invitees.table', $guest), ['table_number' => 2])->assertRedirect(route('admin.tables.index'))->assertSessionHasErrors('table_number');
        $this->assertSame(1, $guest->fresh()->table_number);

        $this->patch(route('admin.invitees.table', $guest), ['table_number' => 3])->assertSessionHasNoErrors();
        $this->assertSame(3, $guest->fresh()->table_number);

        $this->patch(route('admin.invitees.table', $guest), ['table_number' => null])->assertSessionHasNoErrors();
        $this->assertNull($guest->fresh()->table_number);
        $this->assertSame('Family A', $guest->fresh()->name);
    }

    public function test_guest_list_offers_a_whatsapp_link_with_the_custom_message(): void
    {
        $invitee = $this->invite('Perera Family');
        $invitee->update(['phone' => '077 123 4567', 'table_number' => 4]);
        $link = route('invitation.show', $invitee->token);

        $this->get(route('admin.message.edit'))->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create())->put(route('admin.message.update'), ['template' => '{link}', 'country_code' => '94'])->assertForbidden();

        $this->actingAs($this->admin())->get(route('admin.invitees.index'))
            ->assertInertia(fn (Assert $page) => $page->where('invitees.data.0.whatsapp_url', fn (string $url) => str_starts_with($url, 'https://wa.me/94771234567?text=') && str_contains(rawurldecode($url), 'Dear Perera Family,') && str_contains(rawurldecode($url), $link)));

        $this->put(route('admin.message.update'), ['template' => 'Hi {name}, table {table} for {seats}', 'country_code' => '94'])->assertSessionHasErrors('template');
        $this->put(route('admin.message.update'), ['template' => 'Hi {name}! Table {table} · {link}', 'country_code' => '+94'])->assertSessionHasErrors('country_code');
        $this->put(route('admin.message.update'), ['template' => 'Hi {name}! Table {table} · {link}', 'country_code' => '44'])->assertRedirect(route('admin.message.edit'))->assertSessionHasNoErrors();

        $this->get(route('admin.invitees.show', $invitee))
            ->assertInertia(fn (Assert $page) => $page->where('invitee.whatsapp_url', 'https://wa.me/44771234567?text='.rawurlencode("Hi Perera Family! Table 4 · {$link}")));

        $invitee->update(['phone' => null]);
        $this->get(route('admin.invitees.show', $invitee))
            ->assertInertia(fn (Assert $page) => $page->where('invitee.whatsapp_url', fn (string $url) => str_starts_with($url, 'https://wa.me/?text=')));
    }

    public function test_phone_numbers_are_saved_with_the_country_code_for_whatsapp(): void
    {
        $invitee = $this->invite();
        $this->actingAs($this->admin());

        foreach (['0771234567', '771234567', '77 123 4567', '+94 77 123 4567', '+94 0771234567', '0094771234567', '94771234567'] as $typed) {
            $this->put(route('admin.invitees.update', $invitee), ['name' => 'Guest', 'phone' => $typed])->assertSessionHasNoErrors();
            $this->assertSame('+94771234567', $invitee->fresh()->phone, "Typed: {$typed}");
        }

        $this->get(route('admin.invitees.show', $invitee))
            ->assertInertia(fn (Assert $page) => $page->where('invitee.whatsapp_url', fn (string $url) => str_starts_with($url, 'https://wa.me/94771234567?text=')));

        $this->put(route('admin.invitees.update', $invitee), ['name' => 'Guest', 'phone' => '+44 20 7946 0958'])->assertSessionHasNoErrors();
        $this->assertSame('+442079460958', $invitee->fresh()->phone);

        $this->put(route('admin.invitees.update', $invitee), ['name' => 'Guest', 'phone' => '12345'])->assertSessionHasErrors('phone');
        $this->put(route('admin.invitees.update', $invitee), ['name' => 'Guest', 'phone' => ''])->assertSessionHasNoErrors();
        $this->assertNull($invitee->fresh()->phone);
    }

    public function test_admin_login_logout_and_non_admin_rejection(): void
    {
        $admin = $this->admin();
        $this->post(route('login'), ['email' => $admin->email, 'password' => 'password'])->assertRedirect(route('admin.invitees.index'));
        $this->assertAuthenticatedAs($admin);
        $this->post(route('logout'))->assertRedirect(route('login'));
        $this->assertGuest();
        $ordinary = User::factory()->create();
        $this->post(route('login'), ['email' => $ordinary->email, 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_login_attempts_are_rate_limited(): void
    {
        $admin = $this->admin();
        for ($i = 0; $i < 5; $i++) {
            $this->post(route('login'), ['email' => $admin->email, 'password' => 'wrong']);
        }
        $this->post(route('login'), ['email' => $admin->email, 'password' => 'password'])->assertSessionHasErrors('email');
        $this->assertGuest();
    }
}
