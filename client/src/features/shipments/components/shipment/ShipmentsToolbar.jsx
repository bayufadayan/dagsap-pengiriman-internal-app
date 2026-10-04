import "./ShipmentsToolbar.css";

import { ArrowDownUp, Check, ListFilter, RefreshCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import MySearchField from "@/components/ui/MySearchField";

const STATUS_FILTERS = [
  {
    value: "all",
    label: "Semua",
  },
  {
    value: "pending",
    label: "Menunggu diproses",
  },
  {
    value: "boxed",
    label: "Sudah dikemas",
  },
  {
    value: "ready_for_pickup",
    label: "Siap diambil",
  },
  {
    value: "on_the_way",
    label: "Dalam perjalanan",
  },
  {
    value: "at_transit",
    label: "Di lokasi transit",
  },
  {
    value: "at_destination",
    label: "Tiba di tujuan",
  },
  {
    value: "unboxed",
    label: "Dikeluarkan dari box",
  },
  {
    value: "delivered",
    label: "Sudah diterima",
  },
  {
    value: "cancelled",
    label: "Dibatalkan",
  },
];

export default function ShipmentsToolbar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  onReset,
  isFetching = false,
}) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const filterRef = useRef(null);

  const hasFilter = search.trim() || status !== "all" || sort !== "newest";

  useEffect(() => {
    function handlePointerDown(event) {
      if (!filterRef.current?.contains(event.target)) {
        setIsFilterOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);

    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  const selectedStatus = STATUS_FILTERS.find((item) => item.value === status);

  return (
    <div className="shipments-toolbar">
      <MySearchField
        label="Cari pengiriman"
        showLabel={false}
        placeholder="Cari kode, penerima, pengirim, atau lokasi..."
        className="shipments-toolbar__search"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      <div className="shipments-toolbar__filter" ref={filterRef}>
        <button
          type="button"
          className={`shipments-toolbar__icon-button${
            status !== "all" ? " shipments-toolbar__icon-button--active" : ""
          }`}
          onClick={() => setIsFilterOpen((current) => !current)}
          aria-label="Filter status pengiriman"
          aria-expanded={isFilterOpen}
          title="Filter status"
        >
          <ListFilter size={18} aria-hidden="true" />

          {status !== "all" && <span className="shipments-toolbar__indicator" />}
        </button>

        {isFilterOpen && (
          <div className="shipments-toolbar__popover" role="menu">
            <div className="shipments-toolbar__popover-header">
              <span>Filter status</span>

              <small>{selectedStatus?.label}</small>
            </div>

            <div className="shipments-toolbar__options">
              {STATUS_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={status === filter.value}
                  className={
                    status === filter.value
                      ? "shipments-toolbar__option shipments-toolbar__option--active"
                      : "shipments-toolbar__option"
                  }
                  onClick={() => {
                    onStatusChange(filter.value);

                    setIsFilterOpen(false);
                  }}
                >
                  <span>{filter.label}</span>

                  {status === filter.value && <Check size={15} aria-hidden="true" />}
                </button>
              ))}
            </div>

            {hasFilter && (
              <button
                type="button"
                className="shipments-toolbar__reset"
                onClick={() => {
                  onReset();
                  setIsFilterOpen(false);
                }}
              >
                <RefreshCcw size={14} aria-hidden="true" />
                Reset filter
              </button>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        className={`shipments-toolbar__icon-button${
          sort !== "newest" ? " shipments-toolbar__icon-button--active" : ""
        }`}
        onClick={() => onSortChange(sort === "newest" ? "oldest" : "newest")}
        aria-label={sort === "newest" ? "Urutkan paling lama" : "Urutkan paling baru"}
        title={sort === "newest" ? "Urutkan paling lama" : "Urutkan paling baru"}
      >
        <ArrowDownUp size={18} aria-hidden="true" />
      </button>

      {isFetching && (
        <span
          className="shipments-toolbar__loading"
          aria-label="Memperbarui daftar pengiriman"
          role="status"
        />
      )}
    </div>
  );
}
