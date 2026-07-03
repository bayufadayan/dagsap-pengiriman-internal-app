export default function SoftContainer({ children, className = "", style }) {
    return (
        <div className={`soft-card ${className}`} style={{ ...style }} >
            {children}
        </div>
    );
}
