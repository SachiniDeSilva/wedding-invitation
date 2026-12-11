import { ArrowUpRight, CalendarHeart, Clock3, MapPin } from "lucide-react";
import Reveal from "./Reveal";

export default function WeddingCelebration({
    event,
    title,
    subtitle,
    label,
    image,
    highlight,
}) {
    const details = [
        [CalendarHeart, event.date_label],
        [Clock3, event.time],
        highlight && [highlight.icon, highlight.text],
    ].filter(Boolean);
    return (
        <section className="wedding-celebration section-pad">
            <Reveal>
                <h2 className="celebration-title">{title}</h2>
                <p className="celebration-subtitle">— {subtitle} —</p>
            </Reveal>
            <div className="celebration-body">
                <Reveal className="celebration-details" delay={0.1}>
                    <h3 className="eyebrow">{label}</h3>
                    <p className="celebration-venue">{event.name}</p>
                    <p className="celebration-address">{event.address}</p>
                    <span className="small-rule" />
                    <ul className="celebration-facts">
                        {details.map(([Icon, text]) => (
                            <li key={text}>
                                <span className="celebration-icon">
                                    <Icon size={15} aria-hidden="true" />
                                </span>
                                {text}
                            </li>
                        ))}
                    </ul>
                </Reveal>
                <Reveal delay={0.2}>
                    <a
                        className={`celebration-map${event.image_orientation === "portrait" ? " is-portrait" : ""}`}
                        href={event.map_url}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <img
                            src={image}
                            alt=""
                            width="1536"
                            height="1024"
                            style={
                                event.image_position
                                    ? { objectPosition: event.image_position }
                                    : undefined
                            }
                        />
                        <span className="celebration-map-label">
                            <MapPin size={15} aria-hidden="true" />
                            View location on map
                            <ArrowUpRight size={15} aria-hidden="true" />
                        </span>
                    </a>
                </Reveal>
            </div>
        </section>
    );
}
