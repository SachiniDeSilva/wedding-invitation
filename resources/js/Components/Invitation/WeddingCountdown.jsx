import { Fragment, useEffect, useState } from "react";

const units = [
    ["days", 86400000],
    ["hours", 3600000],
    ["minutes", 60000],
    ["seconds", 1000],
];

function remaining(target) {
    let left = Math.max(0, target - Date.now());
    return units.map(([label, size]) => {
        const value = Math.floor(left / size);
        left -= value * size;
        return [label, value];
    });
}

export default function WeddingCountdown({ startsAt }) {
    const target = new Date(startsAt).getTime();
    const [parts, setParts] = useState(() => remaining(target));
    useEffect(() => {
        const timer = setInterval(() => setParts(remaining(target)), 1000);
        return () => clearInterval(timer);
    }, [target]);
    if (Number.isNaN(target)) return null;
    if (target <= Date.now()) {
        return (
            <p className="wedding-countdown-done">
                Today we say “I do”
            </p>
        );
    }
    return (
        <>
            <p className="countdown-intro">
                The countdown to forever begins in
            </p>
            <div
                className="wedding-countdown"
                role="timer"
                aria-label="Countdown to the wedding"
            >
                {parts.map(([label, value], index) => (
                    <Fragment key={label}>
                        {index > 0 && (
                            <span
                                className="countdown-separator"
                                aria-hidden="true"
                            >
                                :
                            </span>
                        )}
                        <div className="countdown-unit">
                            <span className="countdown-value">
                                {String(value).padStart(2, "0")}
                            </span>
                            <span className="countdown-label">{label}</span>
                        </div>
                    </Fragment>
                ))}
            </div>
        </>
    );
}
