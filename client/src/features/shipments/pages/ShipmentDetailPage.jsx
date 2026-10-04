import "./ShipmentDetailPage.css";

import { CircleAlert, CircleCheck, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import PageHeader from "@/components/shared/page-header/PageHeader";
import ShipmentRoute from "@/components/shared/tracking/ShipmentRoute";
import ShipmentTracking from "@/components/shared/tracking/ShipmentTracking";
import { useAuth } from "@/features/auth/context/AuthContext";
import copyToClipboard from "@/utils/copyClipboard";
import formatCreatedAt from "@/utils/formatCreatedAt";

import { getShipmentDetailById } from "../api/shipmentApi";
import ShipmentDeliveryProof from "../components/ShipmentDeliveryProof";
import ShipmentDetailActions from "../components/ShipmentDetailActions";
import ShipmentDetailHighlight from "../components/ShipmentDetailHighlight";
import ShipmentItemsSection from "../components/ShipmentItemsSection";

export default function ShipmentDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [requestState, setRequestState] = useState({
    id: null,
    data: null,
    errorMessage: "",
  });

  const [copyStatus, setCopyStatus] = useState("idle");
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
  }, [id]);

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

  if (isLoading) {
    return (
      <div className="shipment-detail-page__state" role="status">
        <span className="shipment-detail-page__loader" />

        <div>
          <strong>Memuat detail pengiriman</strong>
          <span>Informasi kiriman sedang disiapkan.</span>
        </div>
      </div>
    );
  }

  if (requestState.errorMessage) {
    return (
      <div className="shipment-detail-page__state shipment-detail-page__state--error" role="alert">
        <CircleAlert size={22} aria-hidden="true" />

        <div>
          <strong>Detail pengiriman tidak dapat dimuat</strong>

          <span>{requestState.errorMessage}</span>
        </div>
      </div>
    );
  }

  const data = requestState.data;

  if (!data?.shipment) {
    return null;
  }

  const shipment = data.shipment;
  const isSender = shipment.sender?.id === user?.id;
  const route = data.route ?? [];

  const tracking = [...(data.tracking ?? [])].reverse();
  const items = data.items?.data ?? [];
  const itemTotal = data.items?.total ?? items.length;
  const itemCategory = data.items?.category ?? shipment.shipment_category;
  const proofs = data.delivery_proof ?? [];

  return (
    <div className="shipment-detail-page">
      <PageHeader
        title={shipment.code}
        description={
          <>
            Dibuat pada{" "}
            <time dateTime={shipment.created_at}>
              {formatCreatedAt(shipment.created_at, { detail: true })}
            </time>
          </>
        }
        breadcrumbs={[
          {
            label: "Dashboard",
            to: "/dashboard/user",
          },
          {
            label: "Pengiriman Saya",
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

      <ShipmentDetailActions shipment={shipment} items={items} isSender={isSender} />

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
          <ShipmentItemsSection items={items} total={itemTotal} category={itemCategory} />
          <ShipmentDeliveryProof proofs={proofs} />
        </aside>
      </div>
    </div>
  );
}
