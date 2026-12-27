import "./AdminSettingsPage.css";

import { useSearchParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import BaSettingsTabs from "@/features/admin/components/berita-acara/BaSettingsTabs";
import BarAccessPanel from "@/features/admin/components/laporan-audit/BarAccessPanel";
import BarCatalogPanel from "@/features/admin/components/laporan-audit/BarCatalogPanel";
import { barTabs } from "@/lib/constants/otherAppsConfig";

export default function AdminBarSettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") === "type" ? "type" : "access";

  function changeTab(tab) {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("tab", tab);
    setSearchParams(nextParams);
  }

  return (
    <div className="admin-settings-page">
      <PageHeader
        title="Audit Report Settings"
        description="Atur akses dan konfigurasi laporan audit."
        breadcrumbs={[
          { label: "Dashboard", to: "/admin/dashboard" },
          { label: "Audit Report Settings" },
        ]}
      />
      <BaSettingsTabs tabs={barTabs} activeTab={activeTab} onChange={changeTab} idPrefix="bar-settings" label="Pengaturan laporan audit" />
      {activeTab === "access" ? <BarAccessPanel /> : <BarCatalogPanel />}
    </div>
  );
}
