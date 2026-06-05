import { NavLink } from "react-router-dom";

export default function SidebarItem({ item, onNavigate }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) => {
        const baseClass =
          "d-flex align-items-center gap-2 rounded-3 text-decoration-none px-3 py-2 fw-medium";

        if (item.isMain) {
          return `${baseClass} bg-primary text-white shadow-sm`;
        }

        return `${baseClass} ${isActive ? "bg-primary-subtle text-primary" : "text-dark"}`;
      }}
      style={{
        transition: "all 0.2s ease",
      }}
    >
      <Icon size={18} strokeWidth={2} />
      <span>{item.label}</span>
    </NavLink>
  );
}
