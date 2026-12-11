import { Phone } from "lucide-react";
import Reveal from "./Reveal";
import Monogram from "./Monogram";

export default function InvitationFooter({ wedding }) {
    return (
        <footer className="invitation-footer section-pad">
            <Reveal>
                <Monogram
                    label={wedding.initials}
                    className="footer-monogram-mark"
                />
                <p className="eyebrow footer-eyebrow">
                    The best things in life are shared
                </p>
                <h2>
                    We can't wait to
                    <br />
                    <em>celebrate with you.</em>
                </h2>
                <p className="signature">
                    With love, {wedding.bride} & {wedding.groom}
                </p>
                <div className="wedding-contacts">
                    <p className="eyebrow">
                        Kindly RSVP by{" "}
                        <time dateTime={wedding.rsvp.date}>
                            {wedding.rsvp.label}
                        </time>
                    </p>
                    <div className="contact-links">
                        {wedding.contacts.map((contact) => (
                            <a
                                key={contact.tel}
                                href={`tel:${contact.tel}`}
                                aria-label={`Call ${contact.name} on ${contact.phone}`}
                            >
                                <span className="contact-icon" aria-hidden="true">
                                    <Phone size={15} />
                                </span>
                                <span className="contact-text">
                                    <em>{contact.name}</em>
                                    <span>{contact.phone}</span>
                                </span>
                            </a>
                        ))}
                    </div>
                </div>
                <p className="footer-credit">
                    &copy; {new Date().getFullYear()} Crafted by{" "}
                    <a
                        href="https://wa.me/94707000865"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Vertex9 on WhatsApp (opens in a new tab)"
                    >
                        Vertex9
                    </a>
                </p>
            </Reveal>
        </footer>
    );
}
