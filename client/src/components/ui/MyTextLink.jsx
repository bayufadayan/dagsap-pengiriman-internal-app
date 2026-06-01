import { Link } from "react-router-dom";
import cn from "@/lib/utils/cn";

export default function MyTextLink({ to = "#", children, className, ...props }) {
  return (
    <Link
      to={to}
      className={cn("link-primary text-decoration-none small fw-medium transition-all", className)}
      {...props}
    >
      {children}
    </Link>
  );
}
