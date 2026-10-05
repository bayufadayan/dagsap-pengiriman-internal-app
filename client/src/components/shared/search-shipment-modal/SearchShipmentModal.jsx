import "./SearchShipmentModal.css";

import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Inbox,
  Package,
  PackageSearch,
  SearchX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "react-bootstrap";

import MyShipmentCard from "@/features/dashboard/components/MyShipmentCard";
import { getIncomingShipments, getMyShipments } from "@/features/shipments/api/shipmentApi";

import SearchShipmentForm from "./SearchShipmentForm";
import SearchShipmentLoadingSkeleton from "./SearchShipmentLoadingSkeleton";

const PAGE_LIMIT = 10;
const SHIPMENT_TABS = [
  {
    id: "mine",
    label: "Kiriman Saya",
    icon: Package,
  },
  {
    id: "incoming",
    label: "Kiriman Masuk",
    icon: Inbox,
  },
];

function createInitialPagination() {
  return {
    page: 1,
    limit: PAGE_LIMIT,
    totalData: 0,
    totalPage: 0,
  };
}

export default function SearchShipmentModal({ initialQuery = "", onClose }) {
  const searchInputRef = useRef(null);
  const requestIdRef = useRef(0);
  const [activeTab, setActiveTab] = useState("mine");
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery.trim());
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [pagination, setPagination] = useState(createInitialPagination);
  const isIncoming = activeTab === "incoming";
  const activeTabLabel = isIncoming ? "Kiriman Masuk" : "Kiriman Saya";

  useEffect(
    () => () => {
      requestIdRef.current += 1;
    },
    [],
  );

  async function loadShipments(query, page = 1, shipmentType = activeTab) {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    try {
      setIsLoading(true);
      setErrorMessage("");

      const getShipments = shipmentType === "incoming" ? getIncomingShipments : getMyShipments;
      const data = await getShipments({
        q: query,
        page,
        limit: PAGE_LIMIT,
      });

      if (requestId !== requestIdRef.current) {
        return;
      }

      setResults(data.rows ?? []);

      setPagination(
        data.pagination ?? {
          page,
          limit: PAGE_LIMIT,
          totalData: 0,
          totalPage: 0,
        },
      );
    } catch (error) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      setResults([]);

      setErrorMessage(error.response?.data?.message ?? "Kiriman gagal dicari. Silakan coba lagi.");
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }

  function handleSearch(query) {
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      return;
    }

    setSubmittedQuery(cleanQuery);
    loadShipments(cleanQuery, 1, activeTab);
  }

  function handleTabChange(nextTab) {
    if (nextTab === activeTab) {
      return;
    }

    setActiveTab(nextTab);
    setResults([]);
    setErrorMessage("");
    setPagination(createInitialPagination());

    if (submittedQuery) {
      loadShipments(submittedQuery, 1, nextTab);
    }
  }

  function handlePageChange(page) {
    if (isLoading || page < 1 || page > pagination.totalPage || page === pagination.page) {
      return;
    }

    loadShipments(submittedQuery, page, activeTab);
  }

  return (
    <Modal
      show
      onHide={onClose}
      onEntered={() => searchInputRef.current?.focus()}
      restoreFocus={false}
      centered
      scrollable
      size="lg"
      className="search-shipment-modal"
      aria-labelledby="search-shipment-modal-title"
    >
      <Modal.Header closeButton closeLabel="Tutup pencarian">
        <div>
          <Modal.Title id="search-shipment-modal-title" as="h2">
            Cari kiriman
          </Modal.Title>

          <p className="search-shipment-modal__subtitle">
            Temukan kiriman yang Anda buat atau terima berdasarkan kode, pengirim, atau penerima.
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        <div className="search-shipment-modal__tabs" role="tablist" aria-label="Jenis kiriman">
          {SHIPMENT_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                id={`search-shipment-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="search-shipment-tabpanel"
                className={isActive ? "search-shipment-modal__tab--active" : undefined}
                onClick={() => handleTabChange(tab.id)}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          id="search-shipment-tabpanel"
          role="tabpanel"
          aria-labelledby={`search-shipment-tab-${activeTab}`}
          aria-busy={isLoading}
        >
          <SearchShipmentForm
            initialQuery={initialQuery}
            placeholder={
              isIncoming
                ? "Cari kode shipment atau pengirim"
                : "Cari kode shipment atau penerima"
            }
            onSearch={handleSearch}
            isLoading={isLoading}
            inputRef={searchInputRef}
          />

        {!submittedQuery && !isLoading && (
          <div className="search-shipment-modal__state" role="status">
            <PackageSearch size={23} aria-hidden="true" />

            <div>
              <strong>Cari {activeTabLabel.toLowerCase()}</strong>
              <span>
                {isIncoming
                  ? "Masukkan kode shipment atau nama pengirim yang mengirim kepada Anda."
                  : "Masukkan kode shipment atau nama penerima kiriman Anda."}
              </span>
            </div>
          </div>
        )}

        {isLoading && <SearchShipmentLoadingSkeleton />}

        {!isLoading && errorMessage && (
          <div
            className="search-shipment-modal__state search-shipment-modal__state--error"
            role="alert"
          >
            <CircleAlert size={23} aria-hidden="true" />

            <div>
              <strong>Pencarian gagal</strong>
              <span>{errorMessage}</span>
            </div>
          </div>
        )}

        {!isLoading && !errorMessage && submittedQuery && results.length === 0 && (
          <div className="search-shipment-modal__state" role="status">
            <SearchX size={23} aria-hidden="true" />

            <div>
              <strong>{activeTabLabel} tidak ditemukan</strong>
              <span>
                Tidak ada {activeTabLabel.toLowerCase()} yang cocok dengan
                &ldquo;{submittedQuery}&rdquo;.
              </span>
            </div>
          </div>
        )}

        {!isLoading && !errorMessage && results.length > 0 && (
          <section
            className="search-shipment-modal__results"
            aria-labelledby="search-shipment-results-title"
          >
            <div className="search-shipment-modal__result-heading">
              <div>
                <h3 id="search-shipment-results-title">Hasil {activeTabLabel}</h3>

                <p>
                  Menampilkan hasil untuk <strong>&ldquo;{submittedQuery}&rdquo;</strong>
                </p>
              </div>

              <span>{pagination.totalData} kiriman</span>
            </div>

            <div className="search-shipment-modal__list">
              {results.map((shipment) => (
                <div className="search-shipment-modal__result-item" key={shipment.id}>
                  <MyShipmentCard
                    shipment={shipment}
                    direction={isIncoming ? "incoming" : "outgoing"}
                  />
                </div>
              ))}
            </div>

            {pagination.totalPage > 1 && (
              <nav
                className="search-shipment-modal__pagination"
                aria-label="Halaman hasil pencarian"
              >
                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={isLoading || pagination.page === 1}
                  aria-label="Halaman sebelumnya"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>

                <div className="search-shipment-modal__pages">
                  {Array.from(
                    {
                      length: pagination.totalPage,
                    },
                    (_, index) => index + 1,
                  ).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => handlePageChange(page)}
                      className={
                        page === pagination.page ? "search-shipment-modal__page--active" : undefined
                      }
                      aria-current={page === pagination.page ? "page" : undefined}
                      aria-label={`Halaman ${page}`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={isLoading || pagination.page === pagination.totalPage}
                  aria-label="Halaman berikutnya"
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </nav>
            )}
          </section>
        )}
        </div>
      </Modal.Body>

      <Modal.Footer>
        <button className="search-shipment-modal__close" type="button" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
