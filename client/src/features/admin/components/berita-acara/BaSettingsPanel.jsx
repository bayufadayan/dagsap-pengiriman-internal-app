import BaTypePanel from "./BaTypePanel";
import BaUserRolePanel from "./BaUserRolePanel";

export default function BaSettingsPanel({ activeTab }) {
  return activeTab === "type" ? <BaTypePanel /> : <BaUserRolePanel />;
}
