import {
    CakeSlice,
    Car,
    Church,
    Martini,
    Mic,
    Sparkles,
    UsersRound,
    Utensils,
} from "lucide-react";
import Reveal from "./Reveal";

const icons = {
    arrival: UsersRound,
    ceremony: Church,
    reception: Car,
    cake: CakeSlice,
    speech: Mic,
    bar: Martini,
    dinner: Utensils,
    exit: Sparkles,
};

export default function WeddingTimeline({ timeline }) {
    return (
        <section className="wedding-timeline section-pad">
            <Reveal>
                <h2 className="celebration-title">Wedding timeline</h2>
                <p className="celebration-subtitle">
                    — The day we say “I do” —
                </p>
            </Reveal>
            <Reveal delay={0.1}>
                <ol className="timeline-list">
                    {timeline.map((moment) => {
                        const Icon = icons[moment.icon] ?? UsersRound;
                        return (
                            <li key={moment.time} className="timeline-item">
                                <time className="timeline-time">
                                    {moment.time}
                                </time>
                                <span className="timeline-icon">
                                    <Icon size={16} aria-hidden="true" />
                                </span>
                                <div className="timeline-copy">
                                    <p className="timeline-title">
                                        {moment.title}
                                    </p>
                                    {moment.note && (
                                        <p className="timeline-note">
                                            {moment.note}
                                        </p>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            </Reveal>
        </section>
    );
}
