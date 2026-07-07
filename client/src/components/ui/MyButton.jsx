import cn from "@/utils/cn";
import { Button } from "react-bootstrap";

/**
 * Props Chioces:
 * - variant: "solid" | "outline" | "plain" (default: "solid")
 * - type: "button" | "submit" (default: "button")
 * - color: "blue" | "red" | "green" | "yellow" (default: "blue")
 * - maxWidth: custom pixels | "small" | "medium" | "large" | "full" (default: "full")
 * - className
 * - children
 * - props: attributes for the button element
 */
export default function MyButton({
  type = "button",
  variant = "solid",
  color = "blue",
  maxWidth = "full",
  className = "",
  style,
  children,
  ...props
}) {
  const colorMap = {
    blue: "#0142AF",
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
      type={type}
      className={cn(
        "my-btn w-100 px-4 fw-semibold rounded-3 transition-all d-flex align-items-center justify-content-center gap-2",
        variant === "solid" && "btn-solid",
        variant === "outline" && "btn-outline",
        variant === "plain" && "btn-plain",
        className,
      )}
      style={{ "--btn-bg-color": colorMap[color], "--btn-max-width": maxWidthStyle[maxWidth], ...style }}
      {...props}
    >
      {children}
    </Button>
  );
}
