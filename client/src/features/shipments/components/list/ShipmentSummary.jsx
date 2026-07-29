import SoftContainer from "@/components/ui/SoftContainer";
import SectionTitle from "@/components/shared/SectionTitle";
import SummaryTile from "./SummaryTile";
import { Package, Send, CheckCircle2, XCircle } from "lucide-react";

export default function ShipmentSummary({ summary, isRoundTripOnly }) {
  return (
    <SoftContainer>
      <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

      <SectionTitle
        icon={Package}
        title="Ringkasan"
        description={isRoundTripOnly ? "Data sedang difilter round trip." : "Berdasarkan data yang sedang tampil."}
      />

      <div className="d-flex flex-column gap-2">
        <SummaryTile label="TOTAL" value={summary.total} icon={Package} />
        <SummaryTile label="AKTIF" value={summary.active} icon={Send} />
        <SummaryTile label="SELESAI" value={summary.done} icon={CheckCircle2} tone="done" />
        <SummaryTile label="BATAL" value={summary.cancelled} icon={XCircle} tone="urgent" />
      </div>
    </SoftContainer>
  );
}
