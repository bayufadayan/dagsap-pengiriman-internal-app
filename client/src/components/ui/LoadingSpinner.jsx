import { Spinner } from "react-bootstrap";

export default function LoadingSpinner({ height = 30, width = 30, strokeWidth = 2, color = "#1D72B8" }) {
    return (
        <Spinner
            animation="border"
            style={{
                width,
                height,
                borderWidth: strokeWidth,
                color,
            }}
        />
    );
}