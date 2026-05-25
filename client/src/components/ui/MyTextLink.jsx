import cn from "@/utils/cn";

export default function TextLink({ href = "#", children, className, ...props }) {
  return (
    <a
      href={href}
      className={cn("link-primary text-decoration-none small fw-medium transition-all", className)}
      {...props}
    >
      {children}
    </a>
  );
}
