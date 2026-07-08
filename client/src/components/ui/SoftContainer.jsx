export default function SoftContainer({ children, className = "", style }) {
  return (
    <div className={`soft-card ${className} bg-white`} style={{ ...style, border: "1px solid #c3c6d6" }}>
      {children}
    </div>
  );
}
