import SidebarItem from "./SidebarItem";

export default function SidebarGroup({ group, onNavigate }) {
  return (
    <div className="d-flex flex-column gap-2">
      <div className="text-secondary fw-medium" style={{ fontSize: 12 }}>
        {group.title}
      </div>

      <div className="d-flex flex-column">
        {group.items.map((item) => (
          <SidebarItem key={item.label} item={item} onNavigate={onNavigate} />
        ))}
      </div>
    </div>
  );
}
