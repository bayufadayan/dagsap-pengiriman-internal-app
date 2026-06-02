import cn from "@/lib/utils/cn";
import { Button } from "react-bootstrap";

export function MyButton({
  children,
  type = "button",
  variant = "solid",
  className = "",
  style,
  ...props
}) {
  return (
    <Button
      type={type}
      className={cn(
        "w-100 px-4 fw-semibold rounded-3 transition-all",
        {
          "btn-primary": variant === "solid",
          "btn-outline-primary": variant === "outline",
        },
        className,
      )}
      style={{
        minHeight: "3rem",
        maxHeight: "3rem",
        ...style,
      }}
      {...props}
    >
      {children}
    </Button>
  );
}
