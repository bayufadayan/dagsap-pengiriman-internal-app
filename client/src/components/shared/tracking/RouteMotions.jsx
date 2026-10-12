import "./ShipmentRoute.css";

const chevrons = [0, 12, 24, 36];

export default function RouteMotion() {
  return (
    <span className="shipment-route__motion" aria-hidden="true">
      <svg
        className="shipment-route__motion-horizontal"
        viewBox="0 0 48 8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        {chevrons.map((offset) => (
          <path key={offset} d={`M${offset + 4} 1.5l4 2.5-4 2.5`} />
        ))}
      </svg>

      <svg
        className="shipment-route__motion-vertical"
        viewBox="0 0 8 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        {chevrons.map((offset) => (
          <path key={offset} d={`M1.5 ${offset + 4}l2.5 4 2.5-4`} />
        ))}
      </svg>
    </span>
  );
}
