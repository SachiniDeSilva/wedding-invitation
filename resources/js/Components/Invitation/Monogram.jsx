export const MONOGRAM_SRC = encodeURI(
    "/images/Interlocking Gold S and D Monogram.png",
);

export default function Monogram({ label, className = "" }) {
    return (
        <span
            className={`monogram-mark ${className}`}
            style={{ "--monogram-src": `url("${MONOGRAM_SRC}")` }}
        >
            <img
                src={MONOGRAM_SRC}
                alt={label}
                width="1448"
                height="1086"
                decoding="async"
            />
        </span>
    );
}
