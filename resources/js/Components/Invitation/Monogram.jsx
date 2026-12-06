export default function Monogram({ label, className = "" }) {
    return (
        <img
            className={`monogram-mark ${className}`}
            src="/images/monogram.png"
            alt={label}
            width="201"
            height="240"
            decoding="async"
        />
    );
}
