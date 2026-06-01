import {
  ArrowLeft,
  MoreVertical,
  Package,
  UserRound,
  Box,
  Clock,
  Info,
  Car,
  FileText,
  History,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import UserMobileLayout from "@/layouts/UserMobileLayout";
import { incomingDetail } from "@/data/userDummyData";
import { MyButton } from "@/components/ui/MyButton";

function PurpleBadge({ children }) {
  return (
    <span
      className="badge rounded-pill"
      style={{
        backgroundColor: "#F3E8FF",
        color: "#7C3AED",
      }}
    >
      {children}
    </span>
  );
}

function SectionCard({ title, icon, children }) {
  const Icon = icon;

  return (
    <section className="bg-white border rounded-4 p-3 shadow-sm">
      <h2 className="h5 fw-bold text-primary mb-3 d-flex align-items-center gap-2">
        <Icon size={22} />
        {title}
      </h2>

      {children}
    </section>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="row py-2">
      <div className="col-6 text-secondary">{label}</div>
      <div className="col-6 fw-medium">{value}</div>
    </div>
  );
}

export default function IncomingDetailUserPage() {
  const navigate = useNavigate();

  return (
    <UserMobileLayout hideBottomNav>
      <div className="min-vh-100 bg-white d-flex flex-column">
        <header className="d-flex align-items-center justify-content-between px-3 pt-3 pb-2">
          <button className="btn btn-link text-primary p-0" onClick={() => navigate(-1)}>
            <ArrowLeft size={28} />
          </button>

          <h1 className="h4 fw-bold mb-0">Detail Penerimaan</h1>

          <button className="btn btn-link text-primary p-0">
            <MoreVertical size={26} />
          </button>
        </header>

        <main className="flex-grow-1 overflow-auto px-3 pb-3">
          <div className="d-flex flex-column gap-3">
            <section className="bg-white border rounded-4 p-3 shadow-sm">
              <div className="d-flex gap-3 align-items-start">
                <div
                  className="rounded-4 d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: 76,
                    height: 76,
                    backgroundColor: "#F3E8FF",
                    color: "#7C3AED",
                  }}
                >
                  <Package size={36} />
                </div>

                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between gap-2">
                    <div>
                      <div className="fw-bold fs-3 lh-sm">{incomingDetail.id}</div>
                      <div className="fw-bold fs-4">{incomingDetail.title}</div>
                    </div>

                    <PurpleBadge>{incomingDetail.status}</PurpleBadge>
                  </div>

                  <p className="text-secondary mb-2 mt-1">{incomingDetail.description}</p>

                  <div className="small text-secondary mb-2">
                    <UserRound size={16} className="me-2" />
                    Dari: <span className="text-primary fw-semibold">{incomingDetail.sender}</span>
                  </div>

                  <div className="small text-secondary mb-2">
                    <Box size={16} className="me-2" />
                    {incomingDetail.itemCount} barang • {incomingDetail.currentPosition}
                  </div>

                  <div className="small text-secondary">
                    <Clock size={16} className="me-2" />
                    Estimasi tiba:{" "}
                    <span className="text-primary fw-semibold">{incomingDetail.eta}</span>
                  </div>
                </div>
              </div>
            </section>

            <SectionCard title="Informasi Penerimaan" icon={Info}>
              <InfoRow label="Penerima" value={incomingDetail.receiver} />
              <InfoRow label="Urutan Tujuan" value={incomingDetail.currentPosition} />
              <InfoRow label="Status" value={<PurpleBadge>Menunggu diterima</PurpleBadge>} />
              <InfoRow label="Estimasi Tiba" value={incomingDetail.eta} />
            </SectionCard>

            <SectionCard title="Barang / Dokumen" icon={Box}>
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-4 d-flex align-items-center justify-content-center"
                  style={{
                    width: 56,
                    height: 56,
                    backgroundColor: "#8B5CF6",
                    color: "#ffffff",
                  }}
                >
                  <Box size={28} />
                </div>

                <div className="flex-grow-1">
                  <div className="fw-bold">{incomingDetail.item.name}</div>
                  <div className="text-secondary">{incomingDetail.item.type}</div>
                </div>

                <span className="badge bg-light text-primary border px-3 py-2">
                  {incomingDetail.item.code}
                </span>

                <span className="badge bg-success-subtle text-success px-3 py-2">
                  {incomingDetail.item.status}
                </span>
              </div>
            </SectionCard>

            <SectionCard title="Pengirim" icon={UserRound}>
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <div className="fw-bold">{incomingDetail.sender}</div>
                  <div className="text-secondary">{incomingDetail.senderDepartment}</div>
                  <div className="text-secondary">{incomingDetail.senderEmail}</div>
                </div>

                <ChevronRight className="text-secondary" />
              </div>
            </SectionCard>

            <SectionCard title="Driver" icon={Car}>
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-circle bg-secondary-subtle"
                  style={{ width: 56, height: 56 }}
                />

                <div className="flex-grow-1">
                  <div className="fw-bold">{incomingDetail.driver.name}</div>
                  <div className="text-secondary">{incomingDetail.driver.phone}</div>
                </div>

                <span className="badge bg-success-subtle text-success px-3 py-2">
                  {incomingDetail.driver.status}
                </span>

                <ChevronRight className="text-secondary" />
              </div>
            </SectionCard>

            <SectionCard title="Catatan Tujuan" icon={FileText}>
              <p className="text-secondary mb-0">{incomingDetail.note}</p>
            </SectionCard>

            <SectionCard title="Riwayat Aktivitas" icon={History}>
              {incomingDetail.activities.map((activity, index) => (
                <div key={activity.text} className="d-flex gap-3">
                  <div className="d-flex flex-column align-items-center">
                    <span
                      className="rounded-circle bg-primary d-inline-block"
                      style={{ width: 12, height: 12 }}
                    />
                    {index < incomingDetail.activities.length - 1 && (
                      <div className="bg-primary" style={{ width: 2, minHeight: 34 }} />
                    )}
                  </div>

                  <div className="row flex-grow-1 pb-3">
                    <div className="col-5 text-secondary small">{activity.time}</div>
                    <div className="col-7 small">{activity.text}</div>
                  </div>
                </div>
              ))}
            </SectionCard>
          </div>
        </main>

        <footer className="p-3 bg-white border-top">
          <MyButton>
            <CheckCircle2 size={20} className="me-2" />
            Konfirmasi Terima
          </MyButton>
        </footer>
      </div>
    </UserMobileLayout>
  );
}
