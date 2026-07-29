import SoftContainer from "@/components/ui/SoftContainer";

export default function SummaryCard({ summary }) {
    return (
        <SoftContainer>
            <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

            <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.05rem" }}>
                Ringkasan Incoming
            </h2>

            <p className="body-font mb-3" style={{ color: "var(--airmail-ink)", opacity: 0.62, fontSize: "0.8rem" }}>
                Total mengikuti hasil filter. Angka status kecil dihitung dari data halaman ini.
            </p>

            <div className="d-flex flex-column gap-2">
                <div className="tracking-row d-flex align-items-center justify-content-between">
                    <div>
                        <div className="tracking-code">TOTAL HASIL</div>
                        <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                            Semua incoming sesuai filter
                        </div>
                    </div>

                    <strong style={{ color: "var(--airmail-ink)" }}>{summary.total}</strong>
                </div>

                <div className="tracking-row d-flex align-items-center justify-content-between">
                    <div>
                        <div className="tracking-code">PERLU KONFIRMASI</div>
                        <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                            Status tiba / terkirim
                        </div>
                    </div>

                    <span className="status-stamp status-stamp--transit">{summary.needConfirm}</span>
                </div>

                <div className="tracking-row d-flex align-items-center justify-content-between">
                    <div>
                        <div className="tracking-code">ROUND TRIP</div>
                        <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                            Bisa dikirim balik
                        </div>
                    </div>

                    <span className="status-stamp status-stamp--pending">{summary.roundTrip}</span>
                </div>

                <div className="tracking-row d-flex align-items-center justify-content-between">
                    <div>
                        <div className="tracking-code">SELESAI</div>
                        <div className="body-font" style={{ color: "var(--airmail-ink)", fontSize: "0.84rem" }}>
                            Completed
                        </div>
                    </div>

                    <span className="status-stamp status-stamp--done">{summary.completed}</span>
                </div>
            </div>
        </SoftContainer>
    );
}
