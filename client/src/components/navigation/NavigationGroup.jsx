import "./NavigationGroup.css";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { getNavigationKey } from "@/utils/navigation/navigationHelpers";

import NavigationItem from "./NavigationItem";

export default function NavigationGroup({
  title,
  showHeading = true,
  items = [],
  actions = [],
  activeKey,
  collapsible = false,
  onSelect,
  onActionClick,
}) {
  const [isOpen, setIsOpen] = useState(true);
  if (!items.length && !actions.length) return null;

  const hasActiveItem = [...items, ...actions].some((item) => getNavigationKey(item) === activeKey);
  const content = (
    <div className="navigation-group__items">
      {actions.map((item) => (
        <NavigationItem
          key={getNavigationKey(item)}
          item={item}
          activeKey={activeKey}
          variant="action"
          onSelect={onSelect}
          onActionClick={onActionClick}
        />
      ))}
      {items.map((item) => (
        <NavigationItem
          key={getNavigationKey(item)}
          item={item}
          activeKey={activeKey}
          onSelect={onSelect}
        />
      ))}
    </div>
  );

  if (collapsible) {
    return (
      <details
        className={`navigation-group navigation-group--addon${hasActiveItem ? " navigation-group--active" : ""}`}
        open={isOpen}
        onToggle={(event) => setIsOpen(event.currentTarget.open)}
      >
        <summary className="navigation-group__toggle" aria-label={`Menu tambahan ${title}`}>
          <span className="navigation-group__title">{title}</span>
          <ChevronDown className="navigation-group__chevron" size={16} aria-hidden="true" />
        </summary>
        {content}
      </details>
    );
  }

  return (
    <section className="navigation-group" aria-label={title || "Aksi cepat"}>
      {showHeading && title && <h2 className="navigation-group__heading">{title}</h2>}
      {content}
    </section>
  );
}
