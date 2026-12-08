import { useForm, usePage } from "@inertiajs/react";
import { Heart, HeartCrack } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";

export default function ReserveSeat({ guest, rsvpUrl }) {
    const { flash } = usePage().props;
    const form = useForm({ attending: null, message: guest.message ?? "" });
    const answered = guest.attending !== null && guest.attending !== undefined;
    const [thanking, setThanking] = useState(false);
    const thankYou = useRef(null);

    useEffect(() => {
        const dialog = thankYou.current;
        if (thanking && dialog && !dialog.open) {
            dialog.showModal();
        }
    }, [thanking]);

    function respond(attending) {
        if (attending) {
            setThanking(true);
        }
        if (!rsvpUrl) {
            return;
        }
        form.transform((data) => ({ ...data, attending }));
        form.post(rsvpUrl, {
            preserveScroll: true,
            preserveState: true,
            onError: () => thankYou.current?.close(),
        });
    }

    return (
        <section className="reserve-seat section-pad">
            <Reveal>
                <h2 className="celebration-title">Reserve your seat</h2>
                <p className="celebration-subtitle">
                    — A place set just for you —
                </p>
            </Reveal>
            <Reveal delay={0.1}>
                <form
                    className="reserve-card"
                    onSubmit={(event) => event.preventDefault()}
                >
                    <div className="reserve-details">
                        <div className="reserve-field">
                            <label htmlFor="reserve-name">Name</label>
                            <input
                                id="reserve-name"
                                value={guest.name}
                                readOnly
                                tabIndex={-1}
                            />
                        </div>
                        <div className="reserve-field">
                            <label htmlFor="reserve-seats">No. of seats</label>
                            <input
                                id="reserve-seats"
                                value={guest.seats}
                                readOnly
                                tabIndex={-1}
                            />
                        </div>
                    </div>
                    {guest.table_number ? (
                        <div className="reserve-field">
                            <label htmlFor="reserve-table">Table number</label>
                            <input
                                id="reserve-table"
                                value={guest.table_number}
                                readOnly
                                tabIndex={-1}
                            />
                        </div>
                    ) : (
                        <p className="reserve-note">
                            Your table number will be shared with you as soon as
                            possible.
                        </p>
                    )}
                    <div className="reserve-field">
                        <label htmlFor="reserve-message">
                            {/* Leave us a lovely note <small>optional</small> */}
                        </label>
                        <textarea
                            id="reserve-message"
                            aria-label="Leave us a lovely note"
                            rows={3}
                            maxLength={1000}
                            value={form.data.message}
                            onChange={(event) =>
                                form.setData("message", event.target.value)
                            }
                            placeholder="Your wishes, a memory, a little love…"
                        />
                        {form.errors.message && (
                            <p className="error">{form.errors.message}</p>
                        )}
                    </div>
                    <div className="reserve-actions">
                        <button
                            type="button"
                            className="reserve-button accept"
                            onClick={() => respond(true)}
                            disabled={form.processing}
                            aria-pressed={guest.attending === true}
                        >
                            <Heart size={16} aria-hidden="true" />
                            I'd love to join
                        </button>
                        <button
                            type="button"
                            className="reserve-button decline"
                            onClick={() => respond(false)}
                            disabled={!rsvpUrl || form.processing}
                            aria-pressed={guest.attending === false}
                        >
                            <HeartCrack size={16} aria-hidden="true" />
                            Sadly, I can't make it
                        </button>
                    </div>
                    <p className="reserve-status" aria-live="polite">
                        {!rsvpUrl
                            ? "We look forward to celebrating with you! "
                            : flash?.success
                              ? flash.success
                              : answered
                                ? guest.attending
                                    ? "You're joining us — you can update your reply anytime."
                                    : "We'll miss you — you can change your reply anytime."
                                : ""}
                    </p>
                </form>
            </Reveal>
            <dialog
                ref={thankYou}
                className="thank-you-dialog"
                aria-labelledby="thank-you-title"
                onClose={() => setThanking(false)}
                onClick={(event) => {
                    if (event.target === event.currentTarget) {
                        event.currentTarget.close();
                    }
                }}
            >
                <div className="thank-you-content">
                    <Heart size={26} aria-hidden="true" />
                    <h3 id="thank-you-title">Thank you</h3>
                    <p>for confirming your presence on our special day</p>
                    <form method="dialog">
                        <button className="reserve-button accept" autoFocus>
                            With love
                        </button>
                    </form>
                </div>
            </dialog>
        </section>
    );
}
