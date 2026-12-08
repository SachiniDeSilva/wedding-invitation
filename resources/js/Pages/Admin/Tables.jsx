import { Link, router, usePage } from "@inertiajs/react";
import { Armchair, Pencil, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import AdminLayout from "../../Components/AdminLayout";

const rsvpStatus = (guest) =>
    guest.attending === null
        ? "awaiting"
        : guest.attending
          ? "joining"
          : "declined";

const rsvpLabel = {
    joining: "Joining",
    awaiting: "Awaiting RSVP",
    declined: "Not attending",
};

/**
 * Spread each guest's reserved seats around the table, in order, and mark
 * the seats a guest being placed would take.
 */
function seatMap(table, capacity, previewSeats) {
    const seats = [];
    table.guests.forEach((guest) => {
        for (let i = 0; i < guest.seats; i++) {
            seats.push(guest);
        }
    });
    for (let i = 0; i < previewSeats; i++) {
        seats.push("preview");
    }
    return Array.from(
        { length: Math.max(capacity, seats.length) },
        (_, index) => seats[index] ?? null,
    );
}

function seatClass(seat, highlightedGuest) {
    if (seat === "preview") {
        return "preview";
    }
    if (!seat) {
        return "free";
    }
    return `${rsvpStatus(seat)}${seat.id === highlightedGuest ? " highlighted" : ""}`;
}

function RoundTable({
    table,
    capacity,
    selected,
    highlightedGuest,
    placing,
    isNew,
    onClick,
}) {
    const isCurrentTable = placing?.table_number === table.number;
    const fits =
        !!placing && !isCurrentTable && table.taken + placing.seats <= capacity;
    const seats = seatMap(table, capacity, fits ? placing.seats : 0);
    const full = table.taken >= capacity;
    const over = table.taken > capacity;
    const classes = [
        "hall-table",
        selected && !placing && "selected",
        full && "full",
        table.taken === 0 && "empty",
        isNew && "new",
        placing && (fits ? "can-seat" : "no-room"),
    ]
        .filter(Boolean)
        .join(" ");
    const label = placing
        ? fits
            ? `Seat ${placing.name} at table ${table.number}`
            : isCurrentTable
              ? `${placing.name} is already at table ${table.number}`
              : `Table ${table.number} has no room for ${placing.name}`
        : `Table ${table.number}, ${table.taken} of ${capacity} seats taken`;

    return (
        <button
            type="button"
            className={classes}
            onClick={() => onClick(table.number, fits)}
            disabled={!!placing && !fits}
            aria-pressed={placing ? undefined : selected}
            aria-label={label}
            title={label}
        >
            <span className="hall-table-ring">
                {seats.map((seat, index) => (
                    <span
                        key={index}
                        className={`hall-seat ${seatClass(seat, highlightedGuest)}`}
                        style={{
                            "--angle": `${(360 / seats.length) * index - 90}deg`,
                        }}
                    />
                ))}
                <span className="hall-table-top">
                    <small>{isNew ? "New table" : "Table"}</small>
                    <strong>{table.number}</strong>
                </span>
            </span>
            <span className={`hall-table-count${over ? " over" : ""}`}>
                {placing && isCurrentTable
                    ? "Current table"
                    : placing && !fits
                      ? `Only ${Math.max(0, capacity - table.taken)} free`
                      : `${table.taken}/${capacity}`}
                {!placing && full && !over && " · Full"}
                {!placing && over && " · Over capacity"}
            </span>
        </button>
    );
}

function GuestRow({ guest, placing, onPlace, onRemove, onHover, disabled }) {
    const status = rsvpStatus(guest);
    const isPlacing = placing?.id === guest.id;
    return (
        <li
            className={`seat-guest${isPlacing ? " placing" : ""}`}
            onMouseEnter={() => onHover?.(guest.id)}
            onMouseLeave={() => onHover?.(null)}
        >
            <span className={`hall-seat-swatch ${status}`} aria-hidden="true" />
            <div>
                <Link href={guest.show_url} className="seat-guest-name">
                    {guest.name}
                </Link>
                <p>
                    {guest.seats} {guest.seats === 1 ? "seat" : "seats"} ·{" "}
                    {rsvpLabel[status]}
                    {!guest.is_active && " · Inactive"}
                </p>
            </div>
            <div className="seat-guest-actions">
                <button
                    type="button"
                    className={`seat-action${isPlacing ? " active" : ""}`}
                    onClick={() => onPlace(isPlacing ? null : guest)}
                    aria-pressed={isPlacing}
                    disabled={disabled}
                >
                    <Armchair size={14} aria-hidden="true" />
                    {isPlacing
                        ? "Choosing…"
                        : guest.table_number
                          ? "Move"
                          : "Seat"}
                </button>
                {onRemove && (
                    <button
                        type="button"
                        className="icon-button"
                        onClick={() => onRemove(guest)}
                        aria-label={`Remove ${guest.name} from this table`}
                        title="Remove from table"
                        disabled={disabled}
                    >
                        <X size={15} />
                    </button>
                )}
                <Link
                    href={guest.edit_url}
                    className="icon-button"
                    aria-label={`Edit ${guest.name}`}
                >
                    <Pencil size={15} />
                </Link>
            </div>
        </li>
    );
}

export default function Tables({ tables, unassigned, capacity }) {
    const { errors } = usePage().props;
    const [selectedNumber, setSelectedNumber] = useState(
        tables[0]?.number ?? null,
    );
    const [highlightedGuest, setHighlightedGuest] = useState(null);
    const [placing, setPlacing] = useState(null);
    const [saving, setSaving] = useState(false);
    const hall = useRef(null);

    const seatedGuests = tables.reduce((sum, table) => sum + table.taken, 0);
    const waitingGuests = unassigned.reduce(
        (sum, guest) => sum + guest.seats,
        0,
    );
    const fullTables = tables.filter((table) => table.taken >= capacity).length;
    const newTable = {
        number: (tables.at(-1)?.number ?? 0) + 1,
        taken: 0,
        guests: [],
    };
    const floor = placing ? [...tables, newTable] : tables;
    const selected = tables.find((table) => table.number === selectedNumber);

    useEffect(() => {
        if (!placing) {
            return;
        }
        const cancel = (event) => event.key === "Escape" && setPlacing(null);
        window.addEventListener("keydown", cancel);
        return () => window.removeEventListener("keydown", cancel);
    }, [placing]);

    function startPlacing(guest) {
        setPlacing(guest);
        if (guest && hall.current) {
            const top = hall.current.getBoundingClientRect().top;
            if (top < 0 || top > window.innerHeight * 0.6) {
                hall.current.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                });
            }
        }
    }

    function saveTable(guest, tableNumber, onSuccess) {
        router.patch(
            guest.table_url,
            { table_number: tableNumber },
            {
                preserveScroll: true,
                onStart: () => setSaving(true),
                onFinish: () => setSaving(false),
                onSuccess,
            },
        );
    }

    function handleTableClick(tableNumber, fits) {
        if (!placing) {
            setSelectedNumber(tableNumber);
            return;
        }
        if (fits && !saving) {
            saveTable(placing, tableNumber, () => {
                setPlacing(null);
                setSelectedNumber(tableNumber);
            });
        }
    }

    return (
        <AdminLayout title="Seating plan">
            <div className="page-heading">
                <div>
                    <p className="eyebrow">A place at the table for everyone</p>
                    <h1>Seating plan</h1>
                    <p className="muted">
                        Every table holds up to {capacity} guests. Press{" "}
                        <strong>Seat</strong> or <strong>Move</strong> on a
                        guest, then click a table.
                    </p>
                </div>
            </div>
            <div className="stats-grid stats-grid-4">
                {[
                    ["Tables in use", tables.filter((t) => t.taken > 0).length],
                    ["Guests seated", seatedGuests],
                    ["Guests without a table", waitingGuests],
                    ["Full tables", fullTables],
                ].map(([label, count]) => (
                    <div className="stat" key={label}>
                        <span>{label}</span>
                        <strong>{count.toString().padStart(2, "0")}</strong>
                    </div>
                ))}
            </div>

            <ul className="hall-legend" aria-label="Seat colours">
                {["joining", "awaiting", "declined", "free"].map((status) => (
                    <li key={status}>
                        <span className={`hall-seat-swatch ${status}`} />
                        {rsvpLabel[status] ?? "Free seat"}
                    </li>
                ))}
            </ul>

            {errors?.table_number && (
                <p className="notice notice-error" role="alert">
                    {errors.table_number}
                </p>
            )}

            {tables.length === 0 && unassigned.length === 0 ? (
                <div className="empty-state">
                    <h2>No guests yet.</h2>
                    <p>Add guests, then seat them at their tables here.</p>
                </div>
            ) : (
                <div className="hall-layout">
                    <section
                        ref={hall}
                        className={`hall${placing ? " is-placing" : ""}`}
                        aria-label="Reception hall"
                        aria-busy={saving}
                    >
                        {placing && (
                            <div className="placing-bar" role="status">
                                <Armchair size={18} aria-hidden="true" />
                                <p>
                                    Choose a table for{" "}
                                    <strong>{placing.name}</strong> (
                                    {placing.seats}{" "}
                                    {placing.seats === 1 ? "seat" : "seats"})
                                </p>
                                <button
                                    type="button"
                                    className="button secondary"
                                    onClick={() => setPlacing(null)}
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                        <div className="hall-stage">
                            <span>The happy couple</span>
                        </div>
                        {floor.length === 0 ? (
                            <p className="hall-hint">
                                Press <strong>Seat</strong> on a guest below to
                                set up the first table.
                            </p>
                        ) : (
                            <div className="hall-floor">
                                {floor.map((table) => (
                                    <RoundTable
                                        key={table.number}
                                        table={table}
                                        capacity={capacity}
                                        selected={
                                            table.number === selectedNumber
                                        }
                                        highlightedGuest={highlightedGuest}
                                        placing={placing}
                                        isNew={table === newTable}
                                        onClick={handleTableClick}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                    <aside className="seat-panel" aria-live="polite">
                        {selected ? (
                            <>
                                <p className="eyebrow">Seated together</p>
                                <h2>Table {selected.number}</h2>
                                <div className="seat-meter" aria-hidden="true">
                                    <span
                                        style={{
                                            width: `${Math.min(100, (selected.taken / capacity) * 100)}%`,
                                        }}
                                    />
                                </div>
                                <p className="muted">
                                    {selected.taken} of {capacity} seats taken ·{" "}
                                    {Math.max(0, capacity - selected.taken)}{" "}
                                    free
                                </p>
                                {selected.guests.length === 0 ? (
                                    <p className="muted">
                                        No one is seated here yet.
                                    </p>
                                ) : (
                                    <ul className="seat-guests">
                                        {selected.guests.map((guest) => (
                                            <GuestRow
                                                key={guest.id}
                                                guest={{
                                                    ...guest,
                                                    table_number:
                                                        selected.number,
                                                }}
                                                placing={placing}
                                                onPlace={startPlacing}
                                                onRemove={(g) =>
                                                    saveTable(g, null)
                                                }
                                                onHover={setHighlightedGuest}
                                                disabled={saving}
                                            />
                                        ))}
                                    </ul>
                                )}
                            </>
                        ) : (
                            <p className="muted">
                                Click a table to see who is seated there.
                            </p>
                        )}
                    </aside>
                </div>
            )}

            {(unassigned.length > 0 || tables.length > 0) && (
                <section className="unassigned">
                    <div className="list-toolbar">
                        <h2>
                            Waiting for a table{" "}
                            <span className="count">{unassigned.length}</span>
                        </h2>
                    </div>
                    {unassigned.length === 0 ? (
                        <p className="muted">Everyone has a place. Lovely.</p>
                    ) : (
                        <ul className="seat-guests unassigned-grid">
                            {unassigned.map((guest) => (
                                <GuestRow
                                    key={guest.id}
                                    guest={{ ...guest, table_number: null }}
                                    placing={placing}
                                    onPlace={startPlacing}
                                    disabled={saving}
                                />
                            ))}
                        </ul>
                    )}
                </section>
            )}
        </AdminLayout>
    );
}
