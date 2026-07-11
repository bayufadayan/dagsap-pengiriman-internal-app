export default function BaseModal({ children, maxWidth = 520 }) {
    return (
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
            style={{
                backgroundColor: "rgba(26,43,76,0.28)",
                zIndex: 1050,
                padding: "1rem",
            }}
        >
            <div
                className="bg-white w-100"
                style={{
                    maxWidth,
                    borderRadius: 10,
                    border: "1px solid var(--airmail-pale)",
                    overflow: "hidden",
                    maxHeight: "92vh",
                    overflowY: "auto",
                }}
            >
                <div className="airmail-stripe" style={{ height: 6 }} />
                {children}
            </div>
        </div>
    );
}