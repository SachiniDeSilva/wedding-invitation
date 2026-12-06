export default function Monogram({ label, className = "" }) {
    return (
        <svg
            className={`monogram-mark ${className}`}
            viewBox="0 0 64 72"
            role="img"
            aria-label={label}
        >
            <g fill="none" stroke="currentColor" strokeWidth="1.1">
                <circle cx="27" cy="7" r="2.6" />
                <line x1="27" y1="10" x2="27" y2="66" />
            </g>
            <g
                fill="currentColor"
                fontFamily='"Cormorant Garamond", Didot, "Bodoni 72", Georgia, serif'
                fontWeight="300"
            >
                <text x="20" y="40" fontSize="46" textAnchor="middle">
                    S
                </text>
                <text x="40" y="66" fontSize="40" textAnchor="middle">
                    D
                </text>
            </g>
        </svg>
    );
}
