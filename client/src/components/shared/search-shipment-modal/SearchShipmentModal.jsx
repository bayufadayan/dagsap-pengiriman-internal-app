import "./SearchShipmentModal.css";

import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  PackageSearch,
  SearchX,
} from "lucide-react";
import { useRef, useState } from "react";
import { Modal } from "react-bootstrap";

import { getMyShipments } from "@/features/dashboard/api/dashboardApi";
import MyShipmentCard from "@/features/dashboard/components/MyShipmentCard";

import SearchShipmentForm from "./SearchShipmentForm";

export default function SearchShipmentModal({ initialQuery = "", onClose }) {
  const searchInputRef = useRef(null);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery.trim());
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const PAGE_LIMIT = 10;

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    totalData: 0,
    totalPage: 0,
  });


  async function loadShipments(query, page = 1) {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await getMyShipments({
        q: query,
        page,
        limit: PAGE_LIMIT,
      });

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
      setResults([]);

      setErrorMessage(error.response?.data?.message ?? "Kiriman gagal dicari. Silakan coba lagi.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSearch(query) {
    const cleanQuery = query.trim();

    if (!cleanQuery) {
      return;
    }

    setSubmittedQuery(cleanQuery);
    loadShipments(cleanQuery, 1);
  }

  function handlePageChange(page) {
    if (isLoading || page < 1 || page > pagination.totalPage || page === pagination.page) {
      return;
    }

    loadShipments(submittedQuery, page);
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
            Temukan kiriman berdasarkan kode shipment, pengirim, atau penerima.
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        <SearchShipmentForm
          initialQuery={initialQuery}
          onSearch={handleSearch}
          isLoading={isLoading}
          inputRef={searchInputRef}
        />

        {!submittedQuery && !isLoading && (
          <div className="search-shipment-modal__state" role="status">
            <PackageSearch size={23} aria-hidden="true" />

            <div>
              <strong>Cari kiriman Anda</strong>
              <span>
                Masukkan kode shipment, nama pengirim, nama penerima, atau catatan kiriman.
              </span>
            </div>
          </div>
        )}

        {isLoading && (
          <div className="search-shipment-modal__state" role="status" aria-live="polite">
            <Clock3 size={23} aria-hidden="true" />

            <div>
              <strong>Mencari kiriman</strong>
              <span>Hasil pencarian sedang disiapkan.</span>
            </div>
          </div>
        )}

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
              <strong>Kiriman tidak ditemukan</strong>
              <span>Tidak ada kiriman yang cocok dengan &ldquo;{submittedQuery}&rdquo;.</span>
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
                <h3 id="search-shipment-results-title">Hasil pencarian</h3>

                <p>
                  Menampilkan hasil untuk <strong>&ldquo;{submittedQuery}&rdquo;</strong>
                </p>
              </div>

              <span>{pagination.totalData} kiriman</span>
            </div>

            <div className="search-shipment-modal__list">
              {results.map((shipment) => (
                <div className="search-shipment-modal__result-item" key={shipment.id}>
                  <MyShipmentCard shipment={shipment} />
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
      </Modal.Body>

      <Modal.Footer>
        <button className="search-shipment-modal__close" type="button" onClick={onClose}>
          Tutup
        </button>
      </Modal.Footer>
    </Modal>
  );
}
