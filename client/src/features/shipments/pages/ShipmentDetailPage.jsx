import "./ShipmentDetailPage.css";

import { CircleCheck, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import ShipmentRoute from "@/components/shared/tracking/ShipmentRoute";
import ShipmentTracking from "@/components/shared/tracking/ShipmentTracking";
import { useAuth } from "@/features/auth/context/AuthContext";
import copyToClipboard from "@/utils/copyClipboard";
import formatDateTime from "@/utils/formatDateTime";

import { cancelShipment, confirmShipmentReceipt, getShipmentDetailById } from "../api/shipmentApi";
import ShipmentDeliveryProof from "../components/shipment-detail/ShipmentDeliveryProof";
import ShipmentDetailActions from "../components/shipment-detail/ShipmentDetailActions";
import ShipmentDetailErrorState from "../components/shipment-detail/ShipmentDetailErrorState";
import ShipmentDetailHighlight from "../components/shipment-detail/ShipmentDetailHighlight";
import ShipmentDetailLoadingSkeleton from "../components/shipment-detail/ShipmentDetailLoadingSkeleton";
import ShipmentItemsSection from "../components/shipment-detail/ShipmentItemsSection";
import ShipmentNote from "../components/shipment-detail/ShipmentNote";
import { forceConfirmShipmentWithProof } from "../service/shipmentReceiptService";

export default function ShipmentDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [requestState, setRequestState] = useState({
    id: null,
    data: null,
    errorMessage: "",
  });

  const [copyStatus, setCopyStatus] = useState("idle");
  const [retryCount, setRetryCount] = useState(0);
  const copyResetTimeout = useRef(null);

  const isLoading = requestState.id !== id;

  useEffect(() => {
    let isCancelled = false;

    async function loadShipmentDetail() {
      try {
        const data = await getShipmentDetailById(id);

        if (!isCancelled) {
          setRequestState({
            id,
            data,
            errorMessage: "",
          });
        }
      } catch (error) {
        if (!isCancelled) {
          setRequestState({
            id,
            data: null,
            errorMessage: error.response?.data?.message ?? "Detail pengiriman gagal dimuat.",
          });
        }
      }
    }

    loadShipmentDetail();

    return () => {
      isCancelled = true;
    };
  }, [id, retryCount]);

  useEffect(
    () => () => {
      window.clearTimeout(copyResetTimeout.current);
    },
    [],
  );

  async function handleCopyCode() {
    const code = requestState.data?.shipment?.code;

    if (!code) {
      return;
    }

    try {
      await copyToClipboard(code);

      window.clearTimeout(copyResetTimeout.current);

      setCopyStatus("copied");

      copyResetTimeout.current = window.setTimeout(() => {
        setCopyStatus("idle");
      }, 1500);
    } catch (error) {
      console.error("Copy error:", error);

      window.clearTimeout(copyResetTimeout.current);
      setCopyStatus("error");
    }
  }

  async function handleConfirmReceipt(payload) {
    return confirmShipmentReceipt(id, payload);
  }

  async function handleForceConfirmReceipt(payload) {
    return forceConfirmShipmentWithProof(id, payload);
  }

  async function handleCancelShipment(payload) {
    return cancelShipment(id, payload);
  }

  function handleMutationSuccess() {
    setRetryCount((current) => current + 1);
  }

  function handleRetry() {
    setRequestState({
      id: null,
      data: null,
      errorMessage: "",
    });
    setRetryCount((current) => current + 1);
  }

  if (isLoading) {
    return <ShipmentDetailLoadingSkeleton />;
  }

  if (requestState.errorMessage) {
    return <ShipmentDetailErrorState message={requestState.errorMessage} onRetry={handleRetry} />;
  }

  const data = requestState.data;

  if (!data?.shipment) {
    return null;
  }

  const shipment = data.shipment;
  const isSender = shipment.sender?.id === user?.id;
  const isRecipient = shipment.recipient?.id === user?.id;
  const route = data.route ?? [];

  const tracking = [...(data.tracking ?? [])].reverse();
  const items = data.items?.data ?? [];
  console.log("TEst item", items);
  console.log("TEst bapa nya items", data);
  const itemTotal = data.items?.total ?? items.length;
  const itemCategory = data.items?.category ?? shipment.shipment_category;
  const proofs = data.delivery_proof ?? [];

  function handleBack() {
    if (location.key !== "default") {
      navigate(-1);
      return;
    }

    navigate(isSender ? "/shipments?tab=mine" : "/shipments?tab=incoming");
  }

  return (
    <div className="shipment-detail-page">
      <PageHeader
        title={shipment.code}
        onBack={handleBack}
        description={
          <>
            Dibuat pada{" "}
            <time dateTime={shipment.created_at}>
              {formatDateTime(shipment.created_at, { detail: true })}
            </time>
          </>
        }
        breadcrumbs={[
          {
            label: "Dashboard",
            to: "/dashboard/user",
          },
          {
            label: isSender ? "Pengiriman Saya" : "Pengiriman Masuk",
            to: isSender ? "/shipments?tab=mine" : "/shipments?tab=incoming",
          },
          {
            label: shipment.id,
          },
        ]}
        actionPlacement="title"
        action={
          <div className="shipment-detail-page__header-copy-container">
            <button
              className={`shipment-detail-page__header-copy${
                copyStatus === "copied"
                  ? " shipment-detail-page__header-copy--copied"
                  : copyStatus === "error"
                    ? " shipment-detail-page__header-copy--error"
                    : ""
              }`}
              type="button"
              onClick={handleCopyCode}
              aria-label={
                copyStatus === "copied"
                  ? "Salin kode lagi"
                  : copyStatus === "error"
                    ? "Gagal menyalin kode. Coba lagi."
                    : "Salin kode pengiriman"
              }
              title="Salin kode pengiriman"
            >
              {copyStatus === "copied" ? (
                <CircleCheck size={18} aria-hidden="true" />
              ) : (
                <Copy size={18} aria-hidden="true" />
              )}
            </button>

            <span
              className={`shipment-detail-page__header-copy-feedback${
                copyStatus === "error" ? " shipment-detail-page__header-copy-feedback--error" : ""
              }`}
              role="status"
            >
              {copyStatus === "copied" && "Berhasil di salin ke clipboard"}
              {copyStatus === "error" && "Gagal menyalin kode. Coba lagi."}
            </span>
          </div>
        }
      />

      <div className="shipment-detail-page__highlights">
        <ShipmentDetailHighlight shipment={shipment} isSender={isSender} />
      </div>

      <ShipmentDetailActions
        shipment={shipment}
        items={items}
        isSender={isSender}
        isRecipient={isRecipient}
        onCancel={handleCancelShipment}
        onConfirm={handleConfirmReceipt}
        onForceConfirm={handleForceConfirmReceipt}
        onSuccess={handleMutationSuccess}
      />

      <div className="shipment-detail-page__body">
        <div className="shipment-detail-page__content">
          <ShipmentRoute stops={route} headingId="shipment-detail-route-title" />

          <ShipmentTracking
            events={tracking}
            headingId="shipment-detail-activity-title"
            actorPrefix="Oleh "
          />
        </div>

        <aside className="shipment-detail-page__aside" aria-label="Informasi pengiriman">
          <ShipmentNote note={shipment.notes} />
          <ShipmentItemsSection items={items} total={itemTotal} category={itemCategory} />
          <ShipmentDeliveryProof proofs={proofs} />
        </aside>
      </div>
    </div>
  );
}
