import { Link, useForm, usePage } from "@inertiajs/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import AdminLayout from "../../Components/AdminLayout";
export default function Form({
    invitee,
    tables = {},
    table_capacity: tableCapacity = 10,
    country_code: countryCode = "94",
}) {
    const { links } = usePage().props;
    const phonePrefix = `+${countryCode}`;
    const localPhone = (phone) =>
        phone?.startsWith(phonePrefix)
            ? phone.slice(phonePrefix.length)
            : (phone ?? "");
    const form = useForm({
        name: invitee?.name ?? "",
        email: invitee?.email ?? "",
        phone: localPhone(invitee?.phone),
        seats: invitee?.seats ?? 1,
        table_number: invitee?.table_number ?? "",
    });
    const selectedTable = Number(form.data.table_number);
    const seatsTakenAtSelectedTable =
        selectedTable > 0
            ? (tables[selectedTable] ?? 0) -
              (invitee?.table_number === selectedTable ? invitee.seats : 0)
            : 0;
    function submit(e) {
        e.preventDefault();
        invitee ? form.put(invitee.update_url) : form.post(links.store);
    }
    return (
        <AdminLayout
            title={invitee ? "Edit invitation" : "A personal invitation"}
        >
            <Link href={links.index} className="text-link">
                <ArrowLeft size={16} />
                Back to guest list
            </Link>
            <div className="form-layout">
                <div>
                    <p className="eyebrow">
                        A little thoughtfulness goes a long way
                    </p>
                    <h1>
                        {invitee ? "The lovely details." : "Make it personal."}
                    </h1>
                    <p className="muted">
                        Their name. Your special day.
                        <br />
                        An invitation made just for them.
                    </p>
                    <div className="mini-invitation">
                        <p className="eyebrow">Especially for</p>
                        <p>{form.data.name || "Someone you love"}</p>
                        <span className="small-rule" />
                        <small>A beautiful beginning.</small>
                    </div>
                </div>
                <form className="form-card" onSubmit={submit}>
                    <h2>{invitee ? "Edit invitee" : "Add an invitee"}</h2>
                    {[
                        [
                            "name",
                            "Guest / family name",
                            "text",
                            "Mr. & Mrs. Fernando",
                        ],
                        ["email", "Email", "email", "Optional"],
                        ["phone", "WhatsApp number", "tel", "77 123 4567"],
                        ["seats", "Number of seats", "number", "1"],
                        ["table_number", "Table number", "number", "Optional"],
                    ].map(([key, label, type, placeholder]) => (
                        <div className="field" key={key}>
                            <label htmlFor={key}>
                                {label}{" "}
                                {["name", "seats"].includes(key) ? (
                                    <span aria-hidden="true">*</span>
                                ) : (
                                    <small>optional</small>
                                )}
                            </label>
                            {key === "phone" && (
                                <p className="field-hint phone-hint">
                                    Invitations sent on WhatsApp go to this
                                    number.
                                </p>
                            )}
                            <div
                                className={
                                    key === "phone" ? "phone-input" : undefined
                                }
                            >
                                {key === "phone" && (
                                    <span
                                        className="phone-prefix"
                                        aria-hidden="true"
                                    >
                                        {phonePrefix}
                                    </span>
                                )}
                                <input
                                    id={key}
                                    type={type}
                                    value={form.data[key]}
                                    onChange={(e) =>
                                        form.setData(key, e.target.value)
                                    }
                                    placeholder={placeholder}
                                    required={["name", "seats"].includes(key)}
                                    min={type === "number" ? 1 : undefined}
                                    max={
                                        key === "seats"
                                            ? 20
                                            : key === "table_number"
                                              ? 999
                                              : undefined
                                    }
                                    list={
                                        key === "table_number"
                                            ? "table-numbers"
                                            : undefined
                                    }
                                    maxLength={
                                        type === "number"
                                            ? undefined
                                            : key === "phone"
                                              ? 40
                                              : 255
                                    }
                                    aria-invalid={!!form.errors[key]}
                                    aria-describedby={
                                        form.errors[key]
                                            ? `${key}-error`
                                            : undefined
                                    }
                                    aria-label={
                                        key === "phone"
                                            ? `WhatsApp number (${phonePrefix})`
                                            : undefined
                                    }
                                />
                            </div>
                            {form.errors[key] && (
                                <p id={`${key}-error`} className="error">
                                    {form.errors[key]}
                                </p>
                            )}
                        </div>
                    ))}
                    <datalist id="table-numbers">
                        {Object.entries(tables).map(([table, taken]) => (
                            <option key={table} value={table}>
                                {`${taken}/${tableCapacity} seats taken`}
                            </option>
                        ))}
                    </datalist>
                    {selectedTable > 0 && (
                        <p className="field-hint">
                            Table {selectedTable}:{" "}
                            {seatsTakenAtSelectedTable +
                                Number(form.data.seats || 0)}
                            /{tableCapacity} seats with this guest.
                        </p>
                    )}
                    <p className="field-hint">
                        Use the name exactly as you’d like it to appear on their
                        invitation.
                    </p>
                    <button className="button full" disabled={form.processing}>
                        {form.processing
                            ? "Saving…"
                            : invitee
                              ? "Save changes"
                              : "Create invitation"}
                        <ArrowUpRight size={17} />
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}
