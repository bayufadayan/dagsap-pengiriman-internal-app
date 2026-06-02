import { useState, useEffect } from "react";
import { ChevronRight, Box, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import UserLayout from "@/layouts/UserLayout";
import ShipmentCard from "@/components/features/user/ShipmentCard";
import Hero from "@/components/shared/hero/Hero";
import CallToAction from "@/components/features/user/CallToAction";
import SearchBar from "@/components/shared/search/SearchBar";
import Summary from "@/components/features/user/Summary";

// API & Store
import { getUserDashboardApi } from "@/api/shipmentService";
import useAuthStore from "@/stores/authStore";

// Helper Mappers (Hanya untuk merapikan teks/warna UI)
function getStatusLabel(status) {
  const map = {
    PENDING: "Menunggu",
    DRIVER_ASSIGNED: "Driver Ditugaskan",
    IN_TRANSIT: "Dalam Perjalanan",
    PARTIAL_DELIVERED: "Sebagian Selesai",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
  };
  return map[status] || status;
}

function getStatusVariant(status) {
  if (status === "PENDING") return "warning";
  if (status === "COMPLETED") return "success";
  if (status === "CANCELLED") return "danger";
  return "primary";
}

export default function DashboardUserPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await getUserDashboardApi();
        if (res.success) {
          setDashboardData(res.data);
        }
      } catch (error) {
        console.error("Gagal memuat dashboard", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleSearch = (e) => {
    if (e.key === "Enter" && e.target.value.trim() !== "") {
      navigate("/user/shipments");
    }
  };

  if (isLoading || !dashboardData) {
    return (
      <UserLayout>
        <div className="min-vh-100 d-flex justify-content-center align-items-center">
          <Loader2 size={40} className="text-primary animate-spin" />
        </div>
      </UserLayout>
    );
  }

  // 1. Format Summary
  const summaryArray = [
    {
      label: "Sedang Diproses",
      value: dashboardData.summary.aktif,
      variant: "primary",
      description: "Pengiriman aktif",
    },
    {
      label: "Menunggu",
      value: dashboardData.summary.menunggu,
      variant: "warning",
      description: "Belum diproses",
    },
    {
      label: "Selesai",
      value: dashboardData.summary.selesai,
      variant: "success",
      description: "Telah sampai",
    },
  ];

  // 2. Format 3 Pengiriman Terbaru
  const recentShipments = dashboardData.recentShipments.map((item) => {
    const activeAssignment = item.assignments?.find((a) => a.status !== "CANCELLED");
    return {
      dbId: item.id,
      id: item.shipment_code,
      title: item.title,
      status: getStatusLabel(item.status),
      statusVariant: getStatusVariant(item.status),
      itemCount: item.itemCount || 0,
      routeCount: item.routeCount || 0,
      currentRoute: item.status === "PENDING" ? "Menunggu admin" : "Sedang diproses",
      driver: activeAssignment?.driver?.fullname || null,
      time: new Date(item.createdAt).toLocaleDateString("id-ID"),
      type: "package",
    };
  });

  // 3. Format 3 Penerimaan Terbaru
  const recentIncoming = dashboardData.recentIncoming.map((item) => ({
    dbId: item.id,
    id: item.shipment_code,
    title: item.title,
    sender: item.creator?.fullname || "Admin",
    itemCount: item.itemCount || "-",
  }));

  return (
    <UserLayout>
      <div className="px-3 px-lg-4 pt-4 pb-3 pb-lg-4">
        <Hero name={user?.fullname || "Pengguna"} />

        <div className="row g-4">
          <div className="col-12 col-xl-8 gap-3 d-flex flex-column">
            <CallToAction />

            <SearchBar
              placeholder="Cari SPID pengiriman (Tekan Enter)..."
              onKeyDown={handleSearch}
            />

            <Summary data={summaryArray} />

            <section>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 fw-bold mb-0">Pengiriman Terbaru</h2>
                <Link to="/user/shipments" className="small fw-semibold text-decoration-none">
                  Lihat semua
                </Link>
              </div>

              <div className="row row-cols-1 row-cols-xxl-2 g-3">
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
                <h2 className="h5 fw-bold mb-0">Penerimaan Untuk Saya</h2>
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
                              width: 52,
                              height: 52,
                              backgroundColor: "#F3E8FF",
                              color: "#7C3AED",
                            }}
                          >
                            <Box size={24} />
                          </div>

                          <div className="flex-grow-1">
                            <div className="fw-bold">{item.id}</div>
                            <div className="small fw-semibold">{item.title}</div>
                            <div className="small text-secondary">
                              {item.itemCount} barang • Dari: {item.sender}
                            </div>
                          </div>

                          <ChevronRight className="text-secondary flex-shrink-0" />
                        </div>
                      </article>
                    </Link>
                  ))
                ) : (
                  <div className="text-center p-4 border border-dashed rounded-4 text-secondary small">
                    Tidak ada barang yang sedang menuju ke kamu.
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
