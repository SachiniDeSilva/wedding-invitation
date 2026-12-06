export const MONOGRAM_SRC = encodeURI(
    "/images/Interlocking Gold S and D Monogram.png",
);

export default function Monogram({ label, className = "" }) {
    return (
        <img
            className={`monogram-mark ${className}`}
            src={MONOGRAM_SRC}
            alt={label}
            width="1448"
            height="1086"
            decoding="async"
        />
    );
}
