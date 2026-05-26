import cn from "@/utils/cn";
import { Button } from "react-bootstrap";

export function MyButton({
  children,
  type = "button",
  variant = "solid",
  className = "",
  ...props
}) {
  return (
    <Button
      type={type}
      className={cn(
        "w-100 py-2 px-4 fw-semibold rounded transition-all",
        {
          "btn-primary": variant === "solid",
          "btn-outline-primary": variant === "outline",
        },

        className,
      )}
      {...props}

      style={{ height: "3rem" }}
    >
      {children}
    </Button>
  );
}
