export default function UpdateMarkdownLink({ href, children, title }) {
  if (!href) return <span>{children}</span>;
  const external = /^(https?:)?\/\//i.test(href ?? "");
  return (
    <a
      href={href}
      title={title}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
    >
      {children}
    </a>
  );
}
