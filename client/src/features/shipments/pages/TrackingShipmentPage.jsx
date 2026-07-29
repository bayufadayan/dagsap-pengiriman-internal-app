import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Loader2,
  LockKeyhole,
  PackageSearch,
  Search,
  ShieldCheck,
} from "lucide-react";

import MainLayout from "@/layouts/MainLayout";
import Greeting from "@/features/dashboard/components/Greeting";
import SectionTitle from "@/components/shared/SectionTitle";
import { NAV_ITEMS_USER } from "@/lib/constants/navUser";
import {
  VerifyTrackingPhoneModal,
  WrongTrackingPhoneModal,
} from "../components/modals/TrackingVerificationModals";
import {
  InfoRow as TrackingInfoRow,
  TrackingErrorState,
  TrackingInitialState,
  TrackingNotFoundState,
  TrackingResultCard,
  TrackingSearchPanel,
  TrackingSoftCard,
} from "../components/tracking/TrackingSearchContent";
import { useFindShipmentByCodeMutation } from "../hooks/useShipmentMutations";
import { getAllowedPhoneLastFour } from "../utils/shipmentVerification";

export default function TrackingShipmentPage() {
  const navigate = useNavigate();
  const findShipmentMutation = useFindShipmentByCodeMutation();

  const [trackingCode, setTrackingCode] = useState("");
  const [searchState, setSearchState] = useState("initial");
  const [foundShipment, setFoundShipment] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isVerifyOpen, setIsVerifyOpen] = useState(false);
  const [isWrongPhoneOpen, setIsWrongPhoneOpen] = useState(false);
  const [phoneDigits, setPhoneDigits] = useState("");

  async function handleSearch() {
    const cleanCode = trackingCode.trim().toUpperCase();
    if (!cleanCode) return;

    setSearchState("loading");
    setFoundShipment(null);
    setErrorMessage("");
    setPhoneDigits("");
    setIsVerifyOpen(false);
    setIsWrongPhoneOpen(false);

    try {
      const shipment =
        await findShipmentMutation.mutateAsync(cleanCode);

      if (!shipment) {
        setSearchState("not-found");
        return;
      }

      setFoundShipment(shipment);
      setSearchState("found");
      setIsVerifyOpen(true);
    } catch (error) {
      setSearchState("error");
      setErrorMessage(error?.response?.data?.message || "Gagal mencari shipment. Silakan coba lagi.");
    }
  }

  function handleConfirmPhone() {
    const allowedPhoneDigits = getAllowedPhoneLastFour(foundShipment);
    const isDemoFallbackAllowed = allowedPhoneDigits.length === 0 && phoneDigits === "0000";
    const isMatch = allowedPhoneDigits.includes(phoneDigits) || isDemoFallbackAllowed;

    if (!isMatch) {
      setIsVerifyOpen(false);
      setIsWrongPhoneOpen(true);
      return;
    }

    setIsVerifyOpen(false);
    navigate(`/user/tracking/${foundShipment.id}`);
  }

  function handleRetryPhone() {
    setPhoneDigits("");
    setIsWrongPhoneOpen(false);
    setIsVerifyOpen(true);
  }

  return (
    <MainLayout navItems={NAV_ITEMS_USER} greeting={<Greeting />}>
      <div className="min-vh-100 min-vh-md-auto pb-5 pb-md-0">
        <div className="airmail-stripe airmail-stripe--top d-md-none" style={{ height: "10px" }} />

        <div className="pt-4 pb-2 d-none">
          <Greeting />
        </div>

        <div className="px-md-0">
          <div className="mt-3 mt-md-0 mb-4">
            <p className="body-font mb-1" style={{ color: "var(--airmail-ink)", opacity: 0.65, fontSize: "0.8rem" }}>
              Lacak status pengiriman
            </p>

            <h1 className="header-font fw-bold mb-0" style={{ color: "var(--airmail-ink)", fontSize: "1.35rem" }}>
              Tracking Shipment
            </h1>
          </div>

          <div className="mx-auto" style={{ maxWidth: 1120 }}>
            <div className="row g-4">
              <div className="col-12 col-lg-8">
                <TrackingSearchPanel
                  code={trackingCode}
                  setCode={setTrackingCode}
                  onSearch={handleSearch}
                  isLoading={findShipmentMutation.isPending}
                />

                {searchState === "initial" && <TrackingInitialState />}
                {searchState === "loading" && (
                  <TrackingSoftCard className="mt-3">
                    <div className="d-flex align-items-center justify-content-center gap-2 py-4">
                      <Loader2 size={18} className="spin" color="var(--airmail-ink)" />
                      <span
                        className="body-font"
                        style={{ color: "var(--airmail-ink)", opacity: 0.68, fontSize: "0.86rem" }}
                      >
                        Mencari shipment...
                      </span>
                    </div>
                  </TrackingSoftCard>
                )}
                {searchState === "not-found" && (
                  <TrackingNotFoundState code={trackingCode.trim()} />
                )}
                {searchState === "error" && (
                  <TrackingErrorState message={errorMessage} />
                )}
                {searchState === "found" && foundShipment && (
                  <TrackingResultCard
                    shipment={foundShipment}
                    onOpenVerify={() => {
                      setPhoneDigits("");
                      setIsVerifyOpen(true);
                    }}
                  />
                )}
              </div>

              {/* di hide dulu */}
              <div className="col-12 col-lg-4 d-none">
                <div className="position-sticky" style={{ top: 24 }}>
                  <TrackingSoftCard
                    style={{ backgroundColor: "rgba(234, 241, 251, 0.45)" }}
                  >
                    <div className="airmail-stripe mb-3" style={{ height: 6, borderRadius: 999 }} />

                    <SectionTitle
                      icon={ShieldCheck}
                      title="Verifikasi Aman"
                      description="Detail tracking hanya dibuka setelah kode shipment dan 4 digit nomor telepon cocok."
                    />

                    <div className="d-flex flex-column gap-2">
                      <TrackingInfoRow label="LANGKAH 1" value="Masukkan kode shipment" icon={Search} />
                      <TrackingInfoRow label="LANGKAH 2" value="Cek ringkasan shipment" icon={PackageSearch} />
                      <TrackingInfoRow
                        label="LANGKAH 3"
                        value="Verifikasi 4 digit nomor telepon"
                        icon={LockKeyhole}
                      />
                    </div>
                  </TrackingSoftCard>
                </div>
              </div>
            </div>
          </div>
        </div>

        {isVerifyOpen && foundShipment && (
          <VerifyTrackingPhoneModal
            shipment={foundShipment}
            value={phoneDigits}
            setValue={setPhoneDigits}
            onClose={() => setIsVerifyOpen(false)}
            onConfirm={handleConfirmPhone}
          />
        )}

        {isWrongPhoneOpen && (
          <WrongTrackingPhoneModal
            onRetry={handleRetryPhone}
            onCancel={() => {
              setIsWrongPhoneOpen(false);
              setPhoneDigits("");
            }}
          />
        )}
      </div>
    </MainLayout>
  );
}
