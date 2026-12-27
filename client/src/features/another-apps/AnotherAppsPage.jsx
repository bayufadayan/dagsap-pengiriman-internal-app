import "./AnotherAppsPage.css";

import { useState } from "react";
import { Link } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import { useAuth } from "@/features/auth/context/AuthContext";
import { otherAppsConfig } from "@/lib/constants/otherAppsConfig";

export default function AnotherAppsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");

  const filteredApplications = (user?.apps ?? [])
    .filter((app) => app.access)
    .map((app) => {
      const config = otherAppsConfig[app.code];

      if (!config) return null;

      return {
        id: app.code,
        ...config,
      };
    })
    .filter((app) => app !== null)
    .filter((app) => app.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="another-apps-page">
      <PageHeader
        title="Aplikasi Lainnya"
        description="Kumpulan aplikasi internal Dagsap yang dapat diakses."
        breadcrumbs={[{ label: "Dashboard", to: "/dashboard" }, { label: "Aplikasi Lain" }]}
      />

      <div className="application-search mb-4">
        <label htmlFor="search-application" className="form-label">
          Cari nama aplikasi
        </label>

        <input
          id="search-application"
          type="search"
          className="form-control"
          placeholder="Cari aplikasi"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="applications-grid">
        {filteredApplications.map((app) => {
          const Icon = app.icon;
          const Card = app.url ? Link : "div";

          return (
            <Card
              key={app.id}
              className="application-card"
              {...(app.url ? { to: app.url } : { "aria-disabled": true })}
              style={{ "--application-color": app.color }}
            >
              <div className="application-icon">
                <Icon size={44} strokeWidth={1.7} />
              </div>

              <span className="application-name">{app.name}</span>
            </Card>
          );
        })}
      </div>

      {filteredApplications.length === 0 && (
        <div className="text-center text-muted py-5">Aplikasi tidak ditemukan.</div>
      )}
    </div>
  );
}
