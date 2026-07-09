export default function ModalShell({ children, maxWidth = 520 }) {
    return (
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-end align-items-md-center justify-content-center"
            style={{ backgroundColor: "rgba(26,43,76,0.28)", zIndex: 1050, padding: "1rem" }}
        >
            <div
                className="bg-white w-100 d-flex flex-column"
                style={{
                    maxWidth,
                    maxHeight: "90vh",
                    borderRadius: 10,
                    border: "1px solid var(--airmail-pale)",
                    overflow: "hidden",
                }}
            >
                <div className="airmail-stripe" style={{ height: 6, flexShrink: 0 }} />

                <div style={{ overflowY: "auto", flexGrow: 1 }}>{children}</div>
            </div>
        </div>
    );
}
