import { useForm } from "@inertiajs/react";
import { RotateCcw } from "lucide-react";
import { useRef } from "react";
import AdminLayout from "../../Components/AdminLayout";
import WhatsAppIcon from "../../Components/WhatsAppIcon";

const placeholderHints = {
    "{name}": "Guest name",
    "{link}": "Invitation link",
    "{seats}": "Seats reserved",
    "{table}": "Table number",
};

export default function Message({
    template,
    default_template: defaultTemplate,
    country_code: countryCode,
    placeholders,
    update_url: updateUrl,
    sample,
}) {
    const form = useForm({ template, country_code: countryCode });
    const textarea = useRef(null);

    const preview = form.data.template
        .replaceAll("{name}", sample.name)
        .replaceAll("{link}", sample.link)
        .replaceAll("{seats}", String(sample.seats))
        .replaceAll("{table}", String(sample.table));

    function insertPlaceholder(placeholder) {
        const field = textarea.current;
        const start = field?.selectionStart ?? form.data.template.length;
        const end = field?.selectionEnd ?? start;
        const text = form.data.template;
        form.setData(
            "template",
            text.slice(0, start) + placeholder + text.slice(end),
        );
        requestAnimationFrame(() => {
            field?.focus();
            field?.setSelectionRange(
                start + placeholder.length,
                start + placeholder.length,
            );
        });
    }

    function submit(event) {
        event.preventDefault();
        form.put(updateUrl, { preserveScroll: true });
    }

    return (
        <AdminLayout title="WhatsApp message">
            <div className="page-heading">
                <div>
                    <p className="eyebrow">A few warm words, sent with love</p>
                    <h1>WhatsApp message</h1>
                    <p className="muted">
                        This message is sent with each guest’s invitation link
                        when you press the WhatsApp button on the guest list.
                    </p>
                </div>
            </div>
            <div className="message-layout">
                <form className="form-card" onSubmit={submit}>
                    <div className="field">
                        <label htmlFor="template">
                            Message <span aria-hidden="true">*</span>
                        </label>
                        <div
                            className="placeholder-chips"
                            aria-label="Insert a placeholder"
                        >
                            {placeholders.map((placeholder) => (
                                <button
                                    type="button"
                                    key={placeholder}
                                    className="placeholder-chip"
                                    onClick={() =>
                                        insertPlaceholder(placeholder)
                                    }
                                    title={`Insert ${placeholderHints[placeholder] ?? placeholder}`}
                                >
                                    {placeholder}
                                    <small>
                                        {placeholderHints[placeholder]}
                                    </small>
                                </button>
                            ))}
                        </div>
                        <textarea
                            id="template"
                            ref={textarea}
                            className="message-textarea"
                            rows={12}
                            maxLength={2000}
                            value={form.data.template}
                            onChange={(event) =>
                                form.setData("template", event.target.value)
                            }
                            required
                            aria-invalid={!!form.errors.template}
                            aria-describedby={
                                form.errors.template
                                    ? "template-error"
                                    : "template-hint"
                            }
                        />
                        {form.errors.template ? (
                            <p id="template-error" className="error">
                                {form.errors.template}
                            </p>
                        ) : (
                            <p id="template-hint" className="field-hint">
                                {form.data.template.length}/2000 · Keep{" "}
                                <strong>{"{link}"}</strong> so every guest gets
                                their personal invitation.
                            </p>
                        )}
                    </div>
                    <div className="field">
                        <label htmlFor="country_code">
                            Default country code{" "}
                            <span aria-hidden="true">*</span>
                        </label>
                        <input
                            id="country_code"
                            inputMode="numeric"
                            value={form.data.country_code}
                            onChange={(event) =>
                                form.setData(
                                    "country_code",
                                    event.target.value.replace(/\D/g, ""),
                                )
                            }
                            maxLength={4}
                            required
                            aria-invalid={!!form.errors.country_code}
                            aria-describedby="country-code-hint"
                        />
                        <p
                            id="country-code-hint"
                            className={
                                form.errors.country_code
                                    ? "error"
                                    : "field-hint"
                            }
                        >
                            {form.errors.country_code ??
                                `Local numbers like 0771234567 are sent as +${form.data.country_code || "94"} 771234567.`}
                        </p>
                    </div>
                    <div className="message-actions">
                        <button
                            type="button"
                            className="text-link"
                            onClick={() =>
                                form.setData("template", defaultTemplate)
                            }
                        >
                            <RotateCcw size={14} />
                            Reset to the original message
                        </button>
                        <button
                            className="button"
                            disabled={form.processing || !form.isDirty}
                        >
                            {form.processing ? "Saving…" : "Save message"}
                        </button>
                    </div>
                </form>
                <aside className="message-preview" aria-label="Preview">
                    <p className="eyebrow">Preview</p>
                    <div className="wa-phone">
                        <div className="wa-header">
                            <span className="wa-avatar" aria-hidden="true">
                                {sample.name[0]}
                            </span>
                            <span>{sample.name}</span>
                            <WhatsAppIcon size={16} />
                        </div>
                        <div className="wa-chat">
                            <p className="wa-bubble">
                                {preview || (
                                    <em className="muted">
                                        Your message will appear here.
                                    </em>
                                )}
                            </p>
                        </div>
                    </div>
                    <p className="field-hint">
                        Shown with an example guest. Each guest gets their own
                        name and link.
                    </p>
                </aside>
            </div>
        </AdminLayout>
    );
}
