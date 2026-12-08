import { useState } from "react";
import Reveal from "./Reveal";
import AnimatedDivider from "./AnimatedDivider";

/**
 * Arched portrait; falls back to the person's initial while no photo exists.
 */
function CouplePortrait({ src, name }) {
    const [missing, setMissing] = useState(!src);

    return (
        <div className="couple-portrait">
            {missing ? (
                <span className="couple-portrait-initial" aria-hidden="true">
                    {name.charAt(0)}
                </span>
            ) : (
                <img
                    src={src}
                    alt={name}
                    loading="lazy"
                    decoding="async"
                    onError={() => setMissing(true)}
                />
            )}
        </div>
    );
}

export default function InvitationMessage({ wedding, guest, sectionRef }) {
    return (
        <section
            ref={sectionRef}
            tabIndex={-1}
            className="invitation-message section-pad"
            id="invitation-message"
        >
            <Reveal>
                <p className="eyebrow invitation-title">The invitation</p>
                <div className="couple-introduction">
                    <div className="couple-person">
                        <CouplePortrait
                            src={wedding.bride_photo}
                            name={wedding.bride}
                        />
                        <p className="eyebrow">The bride</p>
                        <p className="couple-person-name">
                            {wedding.bride_full_name}
                        </p>
                        <p className="couple-person-parents">
                            daughter of {wedding.bride_parents_title}
                        </p>
                    </div>
                    <span className="ampersand" aria-hidden="true">
                        &
                    </span>
                    <div className="couple-person">
                        <CouplePortrait
                            src={wedding.groom_photo}
                            name={wedding.groom}
                        />
                        <p className="eyebrow">The groom</p>
                        <p className="couple-person-name">
                            {wedding.groom_full_name}
                        </p>
                        <p className="couple-person-parents">
                            son of {wedding.groom_parents_title}
                        </p>
                    </div>
                </div>
            </Reveal>
            <AnimatedDivider />
            <Reveal delay={0.1}>
                <p className="body-copy">
                    We joyfully request the honour of the presence of
                </p>
                <p className="invited-guest">{guest.name}</p>
                <p className="signature">as we celebrate our wedding</p>
            </Reveal>
        </section>
    );
}
