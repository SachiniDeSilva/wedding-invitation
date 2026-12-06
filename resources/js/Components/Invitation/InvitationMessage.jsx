import Reveal from "./Reveal";
import AnimatedDivider from "./AnimatedDivider";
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
