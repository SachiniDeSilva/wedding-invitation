<?php

namespace App\Services;

use App\Models\Invitee;
use App\Models\Setting;

class WhatsAppMessage
{
    /**
     * Placeholders admins can use in the message template.
     *
     * @var array<int, string>
     */
    public const PLACEHOLDERS = ['{name}', '{link}', '{seats}', '{table}'];

    private ?string $template = null;

    private ?string $countryCode = null;

    public function template(): string
    {
        return $this->template ??= Setting::value('whatsapp_template', $this->defaultTemplate());
    }

    public function countryCode(): string
    {
        return $this->countryCode ??= Setting::value('whatsapp_country_code', '94');
    }

    public function save(string $template, string $countryCode): void
    {
        Setting::store('whatsapp_template', $template);
        Setting::store('whatsapp_country_code', $countryCode);
        $this->template = $template;
        $this->countryCode = $countryCode;
    }

    public function defaultTemplate(): string
    {
        $couple = config('wedding.bride').' & '.config('wedding.groom');

        return "Dear {name},\n\nWith great joy, {$couple} invite you to celebrate our wedding.\n\nPlease open your personal invitation and let us know if you can join us:\n{link}\n\nWith love,\n{$couple}";
    }

    /**
     * The message for an invitee, with placeholders filled in.
     */
    public function render(Invitee $invitee): string
    {
        return strtr($this->template(), [
            '{name}' => $invitee->name,
            '{link}' => route('invitation.show', $invitee->token),
            '{seats}' => (string) $invitee->seats,
            '{table}' => $invitee->table_number ? (string) $invitee->table_number : 'to be confirmed',
        ]);
    }

    /**
     * A wa.me link that opens WhatsApp with the message ready to send.
     * Without a usable phone number WhatsApp lets the admin pick the contact.
     */
    public function url(Invitee $invitee): string
    {
        return 'https://wa.me/'.($this->phone($invitee->phone) ?? '').'?text='.rawurlencode($this->render($invitee));
    }

    /**
     * Convert a phone number to the international digits WhatsApp expects (no "+").
     */
    public function phone(?string $phone): ?string
    {
        $international = $this->international($phone);

        return $international ? substr($international, 1) : null;
    }

    /**
     * Normalise a phone number to international form, e.g. "0771234567" → "+94771234567".
     * Local numbers (with or without the leading 0) get the default country code.
     */
    public function international(?string $phone): ?string
    {
        $phone = trim((string) $phone);
        $digits = preg_replace('/\D+/', '', $phone);

        if (str_starts_with($digits, '00')) {
            $digits = substr($digits, 2);
        } elseif (! str_starts_with($phone, '+') && strlen($digits) <= 10) {
            $digits = $this->countryCode().ltrim($digits, '0');
        }

        $countryCode = $this->countryCode();
        if (str_starts_with($digits, $countryCode.'0')) {
            $digits = $countryCode.ltrim(substr($digits, strlen($countryCode)), '0');
        }

        return strlen($digits) >= 10 && strlen($digits) <= 15 ? '+'.$digits : null;
    }
}
