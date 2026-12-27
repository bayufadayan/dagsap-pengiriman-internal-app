import "./AdminSettingsPage.css";

import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import BaSettingsPanel from "@/features/admin/components/berita-acara/BaSettingsPanel";
import BaSettingsTabs from "@/features/admin/components/berita-acara/BaSettingsTabs";
import { baTabs } from "@/lib/constants/otherAppsConfig";

export default function AdminBaSettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const activeTab = requestedTab === "flow" || requestedTab === "mapping"
    ? "type"
    : baTabs.some((tab) => tab.id === requestedTab) ? requestedTab : "role";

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
    <div className="admin-settings-page">
      <PageHeader
        title="Berita Acara Settings"
        description="Pengaturan aplikasi Berita Acara."
        breadcrumbs={[
          { label: "Dashboard", to: "/admin/dashboard" },
          { label: "Berita Acara Settings" },
        ]}
      />
      <BaSettingsTabs tabs={baTabs} activeTab={activeTab} onChange={handleTabChange} />
      <BaSettingsPanel activeTab={activeTab} />
    </div>
  );
}
