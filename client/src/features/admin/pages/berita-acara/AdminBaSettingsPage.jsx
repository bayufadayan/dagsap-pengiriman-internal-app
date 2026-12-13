import { FileText, ListOrdered, UserRoundCog, UsersRound } from "lucide-react";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import BaSettingsPanel from "@/features/admin/components/berita-acara/BaSettingsPanel";
import BaSettingsTabs from "@/features/admin/components/berita-acara/BaSettingsTabs";

export default function AdminBaSettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabs = [
    { id: "role", label: "Role", icon: UserRoundCog },
    { id: "type", label: "Type", icon: FileText },
    { id: "flow", label: "Flow", icon: ListOrdered },
    { id: "mapping", label: "Mapping PIC", icon: UsersRound },
  ];
  const requestedTab = searchParams.get("tab");
  const activeTab = tabs.some((tab) => tab.id === requestedTab) ? requestedTab : "role";

  useEffect(() => {
    if (requestedTab === activeTab) return;

    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("tab", activeTab);
    setSearchParams(nextParams, { replace: true });
  }, [activeTab, requestedTab, searchParams, setSearchParams]);

  function handleTabChange(nextTab) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("tab", nextTab);
    setSearchParams(nextParams);
  }

  return (
    <div>
      <PageHeader
        title="Berita Acara Settings"
        description="Pengaturan aplikasi Berita Acara."
        breadcrumbs={[
          { label: "Dashboard", to: "/admin/dashboard" },
          { label: "Berita Acara Settings" },
        ]}
      />
      <BaSettingsTabs tabs={tabs} activeTab={activeTab} onChange={handleTabChange} />
      <BaSettingsPanel activeTab={activeTab} />
    </div>
  );
}
