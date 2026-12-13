import "./AnotherPageList.css";

import { useState } from "react";
import { useNavigate } from "react-router";

import PageHeader from "@/components/shared/page-header/PageHeader";
import { useAuth } from "@/features/auth/context/AuthContext";
import { otherAppsConfig } from "@/lib/constants/otherAppsConfig";

export default function AnotherPageList() {
  const navigate = useNavigate();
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

          return (
            <button
              key={app.id}
              type="button"
              className="application-card"
              aria-disabled={!app.url}
              onClick={() => {
                if (app.url) navigate(app.url);
              }}
            >
              <div
                className="application-icon"
                style={{
                  color: app.color,
                  backgroundColor: `${app.color}15`,
                }}
              >
                <Icon size={32} strokeWidth={1.8} />
              </div>

              <span className="application-name">{app.name}</span>
            </button>
          );
        })}
      </div>

      {filteredApplications.length === 0 && (
        <div className="text-center text-muted py-5">Aplikasi tidak ditemukan.</div>
      )}
    </div>
  );
}
