import { Link } from "react-router-dom";
import { ArrowRight, Loader2, ScanLine, SearchX } from "lucide-react";

import DriverMobileLayout from "@/layouts/DriverMobileLayout";
import DriverTaskCard from "@/components/features/driver/DriverTaskCard";
import { useDriverTasksQuery } from "@/hooks/queries/useDriverQueries";
import { getApiErrorMessage } from "@/lib/utils/driverMapper";

export default function ScanDriverPage() {
  const { data: tasks = [], isLoading, isError, error, refetch } = useDriverTasksQuery();

  return (
    <DriverMobileLayout>
      <div className="px-3 px-lg-4 py-3 py-lg-4 mx-auto" style={{ maxWidth: 1440 }}>
        <header className="mb-4">
          <p className="text-uppercase small fw-semibold text-primary mb-1">Scan Barang</p>
          <h1 className="h2 fw-bold mb-1">Pilih Tugas Terlebih Dulu</h1>
          <p className="text-secondary mb-0">
            Scan pickup dan delivery perlu konteks tugas, rute, dan daftar barang. Buka detail tugas
            lalu tekan tombol scan.
          </p>
        </header>

        <section
          className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm mb-3"
          style={{ background: "linear-gradient(135deg, rgba(29,114,184,.08), #fff 68%)" }}
        >
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-4 bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: 56, height: 56 }}
            >
              <ScanLine size={28} />
            </div>

            <div className="flex-grow-1" style={{ minWidth: 0 }}>
              <h2 className="h5 fw-bold mb-1">Scan lewat detail tugas</h2>
              <p className="small text-secondary mb-0">
                Dengan begitu sistem tahu apakah scan ini untuk pickup atau delivery di lokasi
                tertentu.
              </p>
            </div>

            <Link
              to="/driver/tasks"
              className="btn btn-primary rounded-3 fw-semibold d-none d-md-inline-flex"
            >
              Semua Tugas <ArrowRight size={16} className="ms-2" />
            </Link>
          </div>
        </section>

        {isLoading ? (
          <div className="bg-white border rounded-4 p-5 shadow-sm d-flex justify-content-center">
            <Loader2 size={32} className="text-primary animate-spin" />
          </div>
        ) : isError ? (
          <div className="alert alert-danger rounded-4 text-center">
            {getApiErrorMessage(error, "Gagal mengambil tugas driver.")}
            <button
              type="button"
              className="btn btn-outline-danger btn-sm mt-2 d-block mx-auto"
              onClick={() => refetch()}
            >
              Coba Lagi
            </button>
          </div>
        ) : tasks.length > 0 ? (
          <div className="row row-cols-1 row-cols-lg-2 row-cols-xxl-3 g-3">
            {tasks.map((task) => (
              <div key={task.assignmentId} className="col">
                <DriverTaskCard task={task} />
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border rounded-4 p-5 text-center shadow-sm">
            <div className="bg-primary-subtle text-primary rounded-circle p-3 d-inline-flex mb-3">
              <SearchX size={34} />
            </div>
            <div className="fw-bold mb-1">Belum ada tugas aktif</div>
            <div className="small text-secondary">
              Tugas yang sudah diplot admin akan muncul di sini.
            </div>
          </div>
        )}
      </div>
    </DriverMobileLayout>
  );
}
