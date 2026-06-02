import { ChevronRight, Box } from "lucide-react";
import { Link } from "react-router-dom";
import UserLayout from "@/layouts/UserLayout";
import ShipmentCard from "@/components/features/user/ShipmentCard";
import { userSummary, userShipments, incomingShipments } from "@/data/userDummyData";
import Hero from "@/components/shared/hero/Hero";
import CallToAction from "@/components/features/user/CallToAction";
import SearchBar from '@components/shared/search/SearchBar';
import Summary from "@/components/features/user/Summary";

export default function DashboardUserPage() {
  return (
    <UserLayout>
      <div className="px-3 px-lg-4 pt-4 pb-3 pb-lg-4">
          <Hero name="Bayu Fadayan" />

        <div className="row g-4">
          <div className="col-12 col-xl-8 gap-3 d-flex flex-column">
            <CallToAction />
            <SearchBar />

            <Summary data={userSummary} />

            <section>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 fw-bold mb-0">Pengiriman Terbaru</h2>
                <Link to="/user/shipments" className="small fw-semibold text-decoration-none">
                  Lihat semua
                </Link>
              </div>

              <div className="row row-cols-1 row-cols-xxl-2 g-3">
                {userShipments.slice(0, 3).map((shipment) => (
                  <div key={shipment.id} className="col">
                    <ShipmentCard shipment={shipment} compact />
                  </div>
                ))}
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
                {incomingShipments.map((item) => (
                  <article key={item.id} className="bg-light border rounded-4 p-3">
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
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </UserLayout>
  );
}
