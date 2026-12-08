import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MailOpen } from "lucide-react";
import { useEffect, useState } from "react";
import Monogram, { MONOGRAM_SRC } from "./Monogram";

const MINIMUM_LOADING_MS = 1400;
const MAXIMUM_LOADING_MS = 5000;
const OPENING_EASE = [0.7, 0, 0.25, 1];

/**
 * Resolves once the assets needed for the first scene are ready, never
 * rejecting so a missing image can't trap guests behind the curtain.
 */
function preloadFirstScene() {
    const images = [
        MONOGRAM_SRC,
        window.innerWidth > 800
            ? "/images/garden-1400.jpg"
            : "/images/garden-800.jpg",
    ].map(
        (src) =>
            new Promise((resolve) => {
                const image = new Image();
                image.onload = image.onerror = resolve;
                image.src = src;
            }),
    );

    return Promise.all([...images, document.fonts?.ready]).catch(() => {});
}

export default function CurtainIntro({ wedding, onOpen, onFinished }) {
    const reduced = useReducedMotion();
    const [phase, setPhase] = useState("loading");

    useEffect(() => {
        let cancelled = false;
        const minimum = new Promise((resolve) =>
            setTimeout(resolve, reduced ? 300 : MINIMUM_LOADING_MS),
        );
        const maximum = new Promise((resolve) =>
            setTimeout(resolve, MAXIMUM_LOADING_MS),
        );
        Promise.race([
            Promise.all([minimum, preloadFirstScene()]),
            maximum,
        ]).then(() => {
            if (!cancelled) {
                setPhase("ready");
            }
        });

        return () => {
            cancelled = true;
        };
    }, [reduced]);

    function open() {
        setPhase("opening");
        onOpen();
    }

    const opening = phase === "opening";
    const curtainDuration = reduced ? 0.4 : 2.1;
    const curtain = (side) => ({
        initial: false,
        animate: opening
            ? reduced
                ? { opacity: 0 }
                : { x: side === "left" ? "-104%" : "104%", scaleX: 0.55 }
            : { x: 0, scaleX: 1, opacity: 1 },
        transition: { duration: curtainDuration, ease: OPENING_EASE },
        style: { transformOrigin: side === "left" ? "left" : "right" },
    });

    return (
        <motion.div
            className="curtain-intro"
            data-phase={phase}
            role="dialog"
            aria-modal="true"
            aria-label="Your wedding invitation"
            initial={false}
            animate={{ opacity: opening ? 0 : 1 }}
            transition={{
                duration: reduced ? 0.4 : 0.6,
                delay: reduced ? 0 : curtainDuration - 0.4,
            }}
            onAnimationComplete={() => {
                if (opening) {
                    onFinished();
                }
            }}
        >
            <motion.div
                className="curtain-panel curtain-left"
                {...curtain("left")}
            />
            <motion.div
                className="curtain-panel curtain-right"
                {...curtain("right")}
            />
            <motion.div
                className="curtain-valance"
                aria-hidden="true"
                initial={false}
                animate={{ y: opening && !reduced ? "-110%" : 0 }}
                transition={{
                    duration: 1.4,
                    delay: reduced ? 0 : 0.7,
                    ease: OPENING_EASE,
                }}
            />

            <div className="curtain-center">
                <AnimatePresence mode="wait">
                    {phase === "loading" && (
                        <motion.div
                            key="loading"
                            className="curtain-loading"
                            role="status"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            transition={{ duration: 0.5 }}
                        >
                            <Monogram
                                label={wedding.initials}
                                className="curtain-monogram is-loading"
                            />
                            <span className="curtain-progress" />
                            <p>Preparing your invitation…</p>
                        </motion.div>
                    )}
                    {phase === "ready" && (
                        <motion.div
                            key="ready"
                            className="curtain-welcome"
                            initial={{ opacity: 0, y: reduced ? 0 : 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94 }}
                            transition={{ duration: reduced ? 0.2 : 0.8 }}
                        >
                            <Monogram
                                label={wedding.initials}
                                className="curtain-monogram"
                            />
                            <p className="eyebrow">You&rsquo;re Invited</p>
                            <p className="curtain-guest">
                                {wedding.bride} &amp; {wedding.groom}
                            </p>
                            <p className="curtain-couple">
                                Are beginning a beautiful new chapter
                            </p>
                            <button
                                type="button"
                                className="curtain-button"
                                onClick={open}
                                autoFocus
                            >
                                <MailOpen size={16} aria-hidden="true" />
                                Open invitation
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}
