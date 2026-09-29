import "./AccountPanel.css";

import { useId } from "react";

import { roleLabels } from "@/utils/navigation/navigationHelpers";

export default function AccountPanel({
  user,
  activeRole,
  availableRoles = [],
  onRoleChange,
  collapsed = false,
}) {
  const selectId = useId();
  if (collapsed) return null;

  return (
    <section className="account-panel" aria-label="Identitas akun dan tampilan peran">
      {user.position && <p className="account-panel__position">{user.position}</p>}
      <p className="account-panel__name" title={user.name}>
        {user.name || "Akun Anda"}
      </p>
      {user.location?.name && (
        <p className="account-panel__location" title={user.location.name}>
          {user.location.name}
        </p>
      )}
      {availableRoles.length > 1 ? (
        <div className="account-panel__role">
          <label className="visually-hidden" htmlFor={selectId}>
            Tampilan peran
          </label>
          <select
            id={selectId}
            value={activeRole}
            onChange={(event) => onRoleChange(event.target.value)}
          >
            {availableRoles.map((role) => (
              <option key={role} value={role}>
                {roleLabels[role] ?? role}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <p className="account-panel__active-role">{roleLabels[activeRole] ?? activeRole}</p>
      )}
    </section>
  );
}
