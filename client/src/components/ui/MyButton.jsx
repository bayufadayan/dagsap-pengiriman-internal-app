import "./MyButton.css";

import clsx from "clsx";
import { Button } from "react-bootstrap";

export default function MyButton({
  type = "button",
  as,
  variant = "solid",
  color = "blue",
  maxWidth = "full",
  className = "",
  style,
  children,
  ...props
}) {
  const colorMap = {
    blue: "#1d72b8",
    red: "#DC2626",
    green: "#16A34A",
    yellow: "#FACC15",
  };

  const presets = ["full", "small", "medium", "large"];
  let maxWidthValue = 0;
  if (!presets.includes(maxWidth)) {
    maxWidthValue = parseInt(maxWidth, 10);
    maxWidth = "custom";
  }
  const maxWidthStyle = {
    full: "100%",
    small: "140px",
    medium: "240px",
    large: "380px",
    custom: `${maxWidthValue}px`,
  };

  return (
    <Button
      as={as}
      type={as ? undefined : type}
      className={clsx(
        "my-btn w-100 px-4 fw-semibold transition-all d-flex align-items-center justify-content-center gap-2",
        variant === "solid" && "btn-solid",
        variant === "outline" && "btn-outline",
        variant === "plain" && "btn-plain",
        className,
      )}
      style={{
        "--btn-bg-color": colorMap[color] ?? color,
        "--btn-max-width": maxWidthStyle[maxWidth],
        ...style,
      }}
      {...props}
    >
      {children}
    </Button>
  );
}
