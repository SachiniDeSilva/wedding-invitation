import { Volume2, VolumeX } from "lucide-react";
import { useImperativeHandle, useRef, useState } from "react";

const TARGET_VOLUME = 0.55;
const FADE_IN_MS = 2500;

/**
 * Looping background music. `start()` is exposed through the ref so it can be
 * called inside the guest's "Open invitation" click, which browsers require
 * before audio may play.
 */
export default function BackgroundMusic({ ref, src, visible }) {
    const audio = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [unavailable, setUnavailable] = useState(false);

    function fadeIn() {
        const element = audio.current;
        const startedAt = performance.now();
        element.volume = 0;
        const step = (now) => {
            const progress = Math.min(1, (now - startedAt) / FADE_IN_MS);
            element.volume = TARGET_VOLUME * progress;
            if (progress < 1 && !element.paused) {
                requestAnimationFrame(step);
            }
        };
        requestAnimationFrame(step);
    }

    function play() {
        const element = audio.current;
        if (!element) {
            return;
        }
        element
            .play()
            .then(() => {
                setPlaying(true);
                fadeIn();
            })
            .catch(() => setPlaying(false));
    }

    useImperativeHandle(ref, () => ({ start: play }));

    function toggle() {
        if (playing) {
            audio.current.pause();
            setPlaying(false);
        } else {
            play();
        }
    }

    if (!src) {
        return null;
    }

    return (
        <>
            <audio
                ref={audio}
                src={src}
                loop
                preload="metadata"
                onError={() => setUnavailable(true)}
            />
            {visible && !unavailable && (
                <button
                    type="button"
                    className="music-toggle"
                    data-playing={playing}
                    onClick={toggle}
                    aria-label={playing ? "Pause music" : "Play music"}
                    aria-pressed={playing}
                >
                    {playing ? (
                        <Volume2 size={17} aria-hidden="true" />
                    ) : (
                        <VolumeX size={17} aria-hidden="true" />
                    )}
                </button>
            )}
        </>
    );
}
