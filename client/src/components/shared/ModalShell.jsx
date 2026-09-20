import { useEffect } from "react";

let activeScrollLocks = 0;
let originalScrollStyles = null;

function lockPageScroll() {
    if (activeScrollLocks === 0) {
        originalScrollStyles = {
            bodyOverflow: document.body.style.overflow,
            bodyPaddingRight: document.body.style.paddingRight,
            htmlOverflow: document.documentElement.style.overflow,
        };

        const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

        if (scrollbarWidth > 0) {
            const bodyPaddingRight = Number.parseFloat(
                window.getComputedStyle(document.body).paddingRight
            ) || 0;

            document.body.style.paddingRight = `${bodyPaddingRight + scrollbarWidth}px`;
        }

        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";
    }

    activeScrollLocks += 1;
}

function unlockPageScroll() {
    activeScrollLocks = Math.max(activeScrollLocks - 1, 0);

    if (activeScrollLocks === 0 && originalScrollStyles) {
        document.body.style.overflow = originalScrollStyles.bodyOverflow;
        document.body.style.paddingRight = originalScrollStyles.bodyPaddingRight;
        document.documentElement.style.overflow = originalScrollStyles.htmlOverflow;
        originalScrollStyles = null;
    }
}

export default function ModalShell({
    children,
    maxWidth = 520,
    maxHeight = "90vh",
    onClose,
}) {
    useEffect(() => {
        lockPageScroll();
        return unlockPageScroll;
    }, []);

    return (
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
            style={{
                backgroundColor: "rgba(26,43,76,0.28)",
                zIndex: 1050,
                padding: "1rem",
            }}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose?.();
                }
            }}
        >
            <div
                className="bg-white w-100 d-flex flex-column"
                style={{
                    maxWidth,
                    maxHeight,
                    borderRadius: 10,
                    border: "1px solid var(--airmail-pale)",
                    overflow: "hidden",
                }}
                onMouseDown={(event) => {
                    event.stopPropagation();
                }}
            >
                <div
                    className="airmail-stripe"
                    style={{
                        height: 6,
                        flexShrink: 0,
                    }}
                />

                <div
                    style={{
                        overflowY: "auto",
                        flexGrow: 1,
                    }}
                >
                    {children}
                </div>
            </div>
        </div>
    );
}
