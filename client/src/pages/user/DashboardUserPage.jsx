import { useState } from "react";
import { ChevronRight, Box } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import UserLayout from "@/layouts/UserLayout";
import ShipmentCard from "@/components/features/user/ShipmentCard";
import Hero from "@/components/shared/hero/Hero";
import CallToAction from "@/components/features/user/CallToAction";
import SearchBar from "@/components/shared/search/SearchBar";
import Summary from "@/components/features/user/Summary";
import LoadingPage from "@/components/shared/loading-page/LoadingPage";
import ErrorDataFetchingPage from "@/components/shared/error-data-fetching/ErrorDataFetchingPage";

import useAuthStore from "@/stores/authStore";
import { useUserDashboardQuery } from "@/hooks/queries/useUserQueries";
import { normalizeDashboardData } from "@/lib/utils/dashboardUtils";

export default function DashboardUserPage() {
  const navigate = useNavigate();
  const authUser = useAuthStore((state) => state.user);
  const displayName = authUser?.fullname || "Pengguna";

  const [trackCode, setTrackCode] = useState("");

  const { data: userDashboardData, isLoading, isError, refetch } = useUserDashboardQuery();
  const dashboardData = normalizeDashboardData(userDashboardData);
  const { summary, recentShipments, recentIncoming } = dashboardData;

  console.log("all daya", userDashboardData);
  console.log("ada ngga bos", recentIncoming);

  function handleTrackSearch() {
    const code = trackCode.trim();

    if (!code) return;

    navigate(`/user/shipments/${code}`);
  }

  if (isLoading) {
    return (
      <UserLayout>
        <LoadingPage />
      </UserLayout>
    );
  }

  if (isError) {
    return (
      <UserLayout>
        <ErrorDataFetchingPage reset={refetch} />
      </UserLayout>
    );
  }

  return (
    <UserLayout>
      <div className="px-3 px-lg-4 pt-4 pb-3 pb-lg-5">
        <Hero name={displayName} />

        <div className="row g-4">
          <div className="col-12 col-xl-8 gap-3 d-flex flex-column">
            <CallToAction />

            <SearchBar
              value={trackCode}
              onChange={(event) => setTrackCode(event.target.value)}
              onSearch={handleTrackSearch}
              onFilter={() => navigate("/user/shipments")}
              placeholder="Cari kode SPID pengiriman..."
            />

            <Summary data={summary} />

            <section>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="fs-5 fw-bold mb-0">Pengiriman Terbaru</h2>

                <Link to="/user/shipments" className="small fw-semibold text-decoration-none">
                  Lihat semua
                </Link>
              </div>

              <div className="row row-cols-1 row-cols-md-2 g-3">
                {recentShipments.length > 0 ? (
                  recentShipments.map((shipment) => (
                    <div key={shipment.id} className="col">
                      <ShipmentCard shipment={shipment} compact />
                    </div>
                  ))
                ) : (
                  <div className="col-12 text-center p-4 border border-dashed rounded-4 bg-white text-secondary small">
                    Belum ada pengiriman yang kamu buat.
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="col-12 col-xl-4">
            <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="fs-5 fw-bold mb-0">Penerimaan</h2>

                <Link to="/user/incoming" className="small fw-semibold text-decoration-none">
                  Lihat semua
                </Link>
              </div>

              <div className="d-flex flex-column gap-3">
                {recentIncoming.length > 0 ? (
                  recentIncoming.map((item) => (
                    <Link
                      key={item.id}
                      to={`/user/incoming/${item.id}`}
                      className="text-decoration-none text-dark"
                    >
                      <article className="bg-light border rounded-4 p-3 transition-all hover-shadow">
                        <div className="d-flex align-items-center gap-3">
                          <div
                            className="rounded-4 d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                              width: 44,
                              height: 44,
                              backgroundColor: "#F3E8FF",
                              color: "#7C3AED",
                            }}
                          >
                            <Box size={20} />
                          </div>

                          <div className="flex-grow-1" style={{ minWidth: 0 }}>
                            <div className="fw-bold small text-truncate">{item.shipmentCode}</div>

                            <div className="small fw-semibold text-truncate">
                              {item.shipmentTitle}
                            </div>

                            <div
                              className="small text-secondary text-truncate"
                              style={{ fontSize: "0.8rem" }}
                            >
                              {item.itemCount} barang • Dari: {item.sender}
                            </div>

                            <div
                              className="small text-secondary text-truncate"
                              style={{ fontSize: "0.78rem" }}
                            >
                              Lokasi: {item.locationName}
                            </div>
                          </div>

                          <ChevronRight size={18} className="text-secondary flex-shrink-0" />
                        </div>
                      </article>
                    </Link>
                  ))
                ) : (
                  <div className="text-center p-4 border border-dashed rounded-4 text-secondary small">
                    Tidak ada barang menuju ke kamu.
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
