import { PackagePlus } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import Greeting from "@/features/dashboard/components/Greeting";
import MainLayout from "@/layouts/MainLayout";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import ShipmentTabs from "../components/list/ShipmentTabs";
import useUserShipmentNavCounts from "../hooks/useUserShipmentNavCounts";
import MyShipmentIncomingPage from "./MyShipmentIncomingPage";
import MyShipmentPage from "./MyShipmentPage";

const INCOMING_TAB = "incoming";

export default function UserShipmentsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { counts } = useUserShipmentNavCounts();
  const activeTab = searchParams.get("tab") === INCOMING_TAB ? INCOMING_TAB : "mine";

  function handleTabChange(tab) {
    const nextParams = new URLSearchParams(searchParams);

    if (tab === INCOMING_TAB) {
      nextParams.set("tab", INCOMING_TAB);
    } else {
      nextParams.delete("tab");
    }

    setSearchParams(nextParams);
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <main className="pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <header className="d-flex align-items-start justify-content-between gap-3 mt-3 mt-md-0 mb-4">
          <div>
            <p
              className="body-font mb-1"
              style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}
            >
              Pantau kiriman yang Anda buat maupun yang datang
            </p>
            <h1
              className="header-font fw-bold mb-0"
              style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}
            >
              Pengiriman
            </h1>
          </div>

          <button
            type="button"
            onClick={() => navigate("/user/shipments/new")}
            className="btn d-none d-md-flex align-items-center justify-content-center gap-2 fw-semibold"
            style={{
              backgroundColor: "var(--airmail-mid)",
              color: "var(--airmail-white)",
              borderRadius: 6,
              border: "none",
              padding: "0.7rem 1.15rem",
              fontSize: "0.86rem",
            }}
          >
            <PackagePlus size={16} />
            Buat Shipment
          </button>
        </header>

        <ShipmentTabs activeTab={activeTab} onChange={handleTabChange} counts={counts} />

        <section
          id={`shipment-panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`shipment-tab-${activeTab}`}
        >
          {activeTab === INCOMING_TAB ? (
            <MyShipmentIncomingPage embedded />
          ) : (
            <MyShipmentPage embedded />
          )}
        </section>
      </main>
    </MainLayout>
  );
}
