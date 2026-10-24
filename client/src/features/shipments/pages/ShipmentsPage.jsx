import "./ShipmentsPage.css";

import { PackagePlus } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import useCreateShipmentModal from "@/components/shared/create-shipment-modal/context/useCreateShipmentModal";
import PageHeader from "@/components/shared/page-header/PageHeader";
import MyButton from "@/components/ui/MyButton";
import MyShipmentCard from "@/features/dashboard/components/user/MyShipmentCard";

import { getIncomingShipments, getMyShipments } from "../api/shipmentApi";
import ShipmentListState from "../components/shipment/ShipmentListState";
import ShipmentPagination from "../components/shipment/ShipmentPagination";
import ShipmentsLoadingSkeleton from "../components/shipment/ShipmentsLoadingSkeleton";
import ShipmentsTabs from "../components/shipment/ShipmentsTabs";
import ShipmentsToolbar from "../components/shipment/ShipmentsToolbar";

const PAGE_LIMIT = 12;
const INCOMING_TAB = "incoming";

export default function ShipmentsPage() {
  const { openCreateShipmentModal, shipmentDataVersion } = useCreateShipmentModal();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get("tab") === "incoming" ? "incoming" : "mine";

  const searchInput = searchParams.get("q") ?? "";
  const searchQuery = searchInput.trim();
  const pageValue = Number(searchParams.get("page") ?? "1");
  let page = 1;
  if (Number.isSafeInteger(pageValue) && pageValue > 0) {
    page = pageValue;
  }

  const [searchKeyword, setSearchKeyword] = useState(searchQuery);
  const [activeStatus, setActiveStatus] = useState("all");
  const [sortDirection, setSortDirection] = useState("newest");
  const [retryCount, setRetryCount] = useState(0);

  const [requestState, setRequestState] = useState({
    key: "",
    data: null,
    errorMessage: "",
  });

  useEffect(() => {
    if (searchQuery === searchKeyword) {
      return;
    }
    const timeout = window.setTimeout(() => {
      setSearchKeyword(searchQuery);
    }, 350);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [searchQuery, searchKeyword]);

  const requestKey = [
    activeTab,
    page,
    activeStatus,
    searchKeyword,
    retryCount,
    shipmentDataVersion,
  ].join("|");

  useEffect(() => {
    if (searchQuery !== searchKeyword) {
      return;
    }

    let isCancelled = false;

    async function loadShipments() {
      const params = {
        page,
        limit: PAGE_LIMIT,
      };

      if (activeStatus !== "all") {
        params.status = activeStatus;
      }

      if (searchKeyword) {
        params.q = searchKeyword;
      }

      try {
        const data =
          activeTab === INCOMING_TAB
            ? await getIncomingShipments(params)
            : await getMyShipments(params);

        if (!isCancelled) {
          setRequestState({
            key: requestKey,
            data,
            errorMessage: "",
          });
        }
      } catch (error) {
        if (!isCancelled) {
          setRequestState({
            key: requestKey,
            data: null,
            errorMessage: error.response?.data?.message ?? "Daftar pengiriman gagal dimuat.",
          });
        }
      }
    }

    loadShipments();

    return () => {
      isCancelled = true;
    };
  }, [activeStatus, activeTab, page, requestKey, searchKeyword, searchQuery]);

  const isLoading = searchQuery !== searchKeyword || requestState.key !== requestKey;
  const shipments = requestState.data?.rows ?? [];
  const pagination = requestState.data?.pagination ?? {
    page: 1,
    totalPage: 1,
  };

  const hasFilters =
    Boolean(searchInput.trim()) || activeStatus !== "all" || sortDirection !== "newest";

  function handleSearchChange(value) {
    const nextParams = new URLSearchParams(searchParams);

    if (value === "") {
      nextParams.delete("q");
    } else {
      nextParams.set("q", value);
    }

    nextParams.set("page", "1");

    setSearchParams(nextParams, {
      replace: true,
      preventScrollReset: true,
    });
  }

  function handlePageChange(nextPage, replace = false) {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.set("page", String(nextPage));

    setSearchParams(nextParams, {
      replace,
      preventScrollReset: true,
    });
  }

  function handleTabChange(nextTab) {
    const nextParams = new URLSearchParams(searchParams);

    nextParams.set("tab", nextTab);
    nextParams.set("page", "1");

    setSearchParams(nextParams, {
      preventScrollReset: true,
    });
  }

  function handleStatusChange(status) {
    setActiveStatus(status);
    handlePageChange(1, true);
  }

  function handleSortChange(sort) {
    setSortDirection(sort);
    handlePageChange(1, true);
  }

  function handleResetFilters() {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("q");
    nextParams.set("page", "1");

    setSearchParams(nextParams, {
      replace: true,
      preventScrollReset: true,
    });
    setSearchKeyword("");
    setActiveStatus("all");
    setSortDirection("newest");
  }

  function handleRetry() {
    setRequestState({
      key: "",
      data: null,
      errorMessage: "",
    });

    setRetryCount((current) => current + 1);
  }

  return (
    <div className="shipments-page">
      <PageHeader
        title="Pengiriman"
        description="Kelola kiriman yang Anda buat dan kiriman yang menuju Anda."
        breadcrumbs={[
          {
            label: "Dashboard",
            to: "/dashboard/user",
          },
          {
            label: "Pengiriman",
          },
        ]}
        action={
          <MyButton
            color="red"
            className="shipments-page__create"
            onClick={() =>
              openCreateShipmentModal({
                source: "shipments-page",
              })
            }
          >
            <PackagePlus size={18} aria-hidden="true" />
            Buat Pengiriman
          </MyButton>
        }
      />

      <ShipmentsTabs activeTab={activeTab} onChange={handleTabChange} />

      <ShipmentsToolbar
        search={searchInput}
        onSearchChange={handleSearchChange}
        status={activeStatus}
        onStatusChange={handleStatusChange}
        sort={sortDirection}
        onSortChange={handleSortChange}
        onReset={handleResetFilters}
        isFetching={isLoading && Boolean(requestState.data)}
      />

      {isLoading ? (
        <ShipmentsLoadingSkeleton activeTab={activeTab} />
      ) : requestState.errorMessage ? (
        <ShipmentListState
          type="error"
          activeTab={activeTab}
          message={requestState.errorMessage}
          onRetry={handleRetry}
        />
      ) : shipments.length === 0 ? (
        <ShipmentListState type="empty" activeTab={activeTab} hasFilters={hasFilters} />
      ) : (
        <>
          <div className="shipments-page__grid" aria-live="polite">
            {shipments.map((shipment) => (
              <MyShipmentCard
                key={shipment.id}
                shipment={shipment}
                compact
                direction={activeTab === INCOMING_TAB ? "incoming" : "outgoing"}
              />
            ))}
          </div>

          <ShipmentPagination
            page={pagination.page ?? page}
            totalPage={pagination.totalPage ?? 1}
            disabled={isLoading}
            onChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
