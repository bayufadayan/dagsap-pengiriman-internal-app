import { NavLink } from "react-router-dom";

export default function SidebarItem({ item }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      end={item.path === "/admin/"}
      className={({ isActive }) =>
        `d-flex align-items-center gap-2 rounded-3 text-decoration-none px-3 py-2 fw-medium ${
          isActive ? "bg-primary-subtle text-primary" : "text-dark"
        }`
      }
      style={({ isActive }) => ({
        transition: "all 0.2s ease",
        "--hover-bg": isActive ? "transparent" : "rgba(0, 0, 0, 0.04)",
      })}
    >
      <Icon size={18} strokeWidth={2} />
      <span>{item.label}</span>
    </NavLink>
  );
}
