import { useEffect, useRef, useState } from "react";
import { Alert, Button, Modal, Table } from "react-bootstrap";
import * as XLSX from "xlsx";
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Loader2, Upload, X } from "lucide-react";

import axiosInstance from "@/lib/api/axiosInstance";

/* ===========================================================
 * Konfigurasi kolom yang diharapkan dari file Excel.
 * Urutan ini juga dipakai untuk generate template download.
 * =========================================================== */
const EXPECTED_HEADERS = [
  "employee_id",
  "name",
  "email",
  "password",
  "role",
  "phone",
  "position",
  "default_location",
  "status",
];

const ROLE_VALUES = ["user", "pic", "driver", "super_admin"];

const TEMPLATE_SAMPLE_ROWS = [
  {
    employee_id: "EMP-0010",
    name: "Contoh Nama",
    email: "contoh.nama@dagsap.co.id",
    password: "password123",
    role: "user",
    phone: "0812-0000-0000",
    position: "Staff Gudang",
    default_location: "PABRIK SENTUL",
    status: "aktif",
  },
];

function normalizeKey(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
}

function normalizeText(value) {
  return String(value ?? "").trim();
}

function normalizeRole(value) {
  return normalizeText(value).toLowerCase();
}

function normalizeStatus(value) {
  const normalized = normalizeText(value).toLowerCase();

  if (["aktif", "active", "true", "1", "yes", "ya"].includes(normalized)) return true;
  if (["nonaktif", "non-aktif", "inactive", "false", "0", "no", "tidak"].includes(normalized)) {
    return false;
  }

  // Default ke aktif kalau kolom status dikosongkan, supaya tidak
  // diam-diam menonaktifkan akun yang sebenarnya dimaksudkan aktif.
  return normalized === "" ? true : null;
}

/**
 * Validasi satu baris data dari Excel terhadap aturan bisnis:
 * field wajib, format role, dan kecocokan nama lokasi.
 * Mengembalikan { isValid, errors, payload } per baris.
 */
function validateRow(rawRow, rowIndex, locationsByName, existingEmployeeIds) {
  const errors = [];

  const employee_id = normalizeText(rawRow.employee_id);
  const name = normalizeText(rawRow.name);
  const email = normalizeText(rawRow.email);
  const password = normalizeText(rawRow.password);
  const role = normalizeRole(rawRow.role);
  const phone = normalizeText(rawRow.phone);
  const position = normalizeText(rawRow.position);
  const locationName = normalizeText(rawRow.default_location);
  const isActive = normalizeStatus(rawRow.status);

  if (!employee_id) errors.push("ID Pegawai kosong");
  if (existingEmployeeIds.has(employee_id.toLowerCase())) {
    errors.push("ID Pegawai sudah dipakai user lain di sistem");
  }
  if (!name) errors.push("Nama kosong");
  if (!password || password.length < 6) errors.push("Password kosong atau kurang dari 6 karakter");
  if (!role) {
    errors.push("Role kosong");
  } else if (!ROLE_VALUES.includes(role)) {
    errors.push(`Role "${rawRow.role}" tidak dikenali (harus: ${ROLE_VALUES.join(", ")})`);
  }

  let locationId = null;
  if (locationName) {
    const matchedLocation = locationsByName.get(locationName.toLowerCase());
    if (!matchedLocation) {
      errors.push(`Lokasi "${locationName}" tidak ditemukan di data lokasi`);
    } else {
      locationId = matchedLocation.id;
    }
  }

  if (isActive === null) {
    errors.push(`Status "${rawRow.status}" tidak dikenali (gunakan aktif/nonaktif)`);
  }

  return {
    rowNumber: rowIndex + 2, // +2: index 0-based + 1 baris header Excel
    isValid: errors.length === 0,
    errors,
    payload: {
      employee_id,
      name,
      email: email || undefined,
      password,
      role,
      phone: phone || undefined,
      position: position || undefined,
      default_location_id: locationId || undefined,
      is_active: isActive === null ? true : isActive,
      _locationLabel: locationName || "-",
    },
  };
}

function downloadTemplate() {
  const worksheet = XLSX.utils.json_to_sheet(TEMPLATE_SAMPLE_ROWS, {
    header: EXPECTED_HEADERS,
  });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
  XLSX.writeFile(workbook, "template-import-user-spid.xlsx");
}

function StepBadge({ active, done, children }) {
  return (
    <span
      className="d-inline-flex align-items-center gap-1 fw-semibold"
      style={{
        fontSize: "0.74rem",
        color: done ? "#2e7d5a" : active ? "var(--airmail-mid)" : "var(--airmail-ink)",
        opacity: done || active ? 1 : 0.45,
      }}
    >
      {done ? <CheckCircle2 size={13} /> : null}
      {children}
    </span>
  );
}

function ImportLoadingOverlay({ done, total, isTakingLong }) {
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      role="status"
      aria-live="polite"
      aria-busy="true"
      style={{
        zIndex: 2000,
        padding: "1rem",
        backgroundColor: "rgba(26, 43, 76, 0.52)",
        backdropFilter: "blur(2px)",
        cursor: "wait",
      }}
    >
      <div
        className="bg-white w-100 text-center"
        style={{
          maxWidth: 440,
          borderRadius: 12,
          border: "1px solid var(--airmail-pale)",
          boxShadow: "0 18px 50px rgba(26, 43, 76, 0.22)",
          overflow: "hidden",
        }}
      >
        <div className="airmail-stripe" style={{ height: 6 }} />

        <div className="p-4 p-md-5">
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3"
            style={{
              width: 58,
              height: 58,
              borderRadius: 12,
              color: "var(--airmail-mid)",
              backgroundColor: "var(--airmail-pale)",
            }}
          >
            <Loader2 size={27} className="spin" />
          </div>

          <h2 className="header-font fw-bold mb-2" style={{ color: "var(--airmail-ink)", fontSize: "1.1rem" }}>
            {isTakingLong ? "Proses Impor Masih Berlangsung" : "Mengimpor Data User"}
          </h2>

          <p
            className="body-font mb-4"
            style={{
              color: "var(--airmail-ink)",
              opacity: 0.68,
              fontSize: "0.86rem",
              lineHeight: 1.6,
            }}
          >
            {isTakingLong ? (
              <>
                Impor <strong>{total} data user</strong> membutuhkan waktu lebih lama. Mohon tetap bersabar dan jangan
                menutup halaman.
              </>
            ) : (
              <>
                Mohon tunggu, sedang mengimpor <strong>{total} data user</strong>. Waktu proses menyesuaikan jumlah data
                dan kecepatan server.
              </>
            )}
          </p>

          <div className="d-flex justify-content-between body-font mb-2" style={{ fontSize: "0.78rem" }}>
            <span style={{ color: "var(--airmail-ink)", opacity: 0.65 }}>
              {done} dari {total} data diproses
            </span>
            <span className="fw-semibold" style={{ color: "var(--airmail-mid)" }}>
              {progress}%
            </span>
          </div>

          <div
            className="progress"
            role="progressbar"
            aria-valuenow={done}
            aria-valuemin={0}
            aria-valuemax={total}
            style={{ height: 7, backgroundColor: "var(--airmail-pale)" }}
          >
            <div
              className="progress-bar progress-bar-striped progress-bar-animated"
              style={{
                width: `${progress}%`,
                backgroundColor: "var(--airmail-mid)",
                transition: "width 0.2s ease",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UserImportModal({ show, onClose, locations, existingEmployeeIds, onImportDone }) {
  const fileInputRef = useRef(null);

  // step: "select" -> "preview" -> "result"
  const [step, setStep] = useState("select");
  const [fileName, setFileName] = useState("");
  const [parseError, setParseError] = useState("");
  const [parsedRows, setParsedRows] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTakingLong, setIsTakingLong] = useState(false);
  const [submitProgress, setSubmitProgress] = useState({ done: 0, total: 0 });
  const [results, setResults] = useState([]);

  const locationsByName = new Map(locations.map((location) => [normalizeText(location.name).toLowerCase(), location]));

  useEffect(() => {
    if (!isSubmitting) return undefined;

    const timeoutId = window.setTimeout(() => {
      setIsTakingLong(true);
    }, 5000);

    return () => window.clearTimeout(timeoutId);
  }, [isSubmitting]);

  useEffect(() => {
    if (!isSubmitting) return undefined;

    function handleBeforeUnload(event) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isSubmitting]);

  function resetState() {
    setStep("select");
    setFileName("");
    setParseError("");
    setParsedRows([]);
    setIsSubmitting(false);
    setIsTakingLong(false);
    setSubmitProgress({ done: 0, total: 0 });
    setResults([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleClose() {
    if (isSubmitting) return;
    resetState();
    onClose();
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setParseError("");

    const reader = new FileReader();

    reader.onload = (loadEvent) => {
      try {
        const data = new Uint8Array(loadEvent.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheetName = workbook.SheetNames[0];

        if (!firstSheetName) {
          setParseError("File Excel tidak memiliki sheet yang bisa dibaca.");
          return;
        }

        const sheet = workbook.Sheets[firstSheetName];
        const rawJson = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        if (rawJson.length === 0) {
          setParseError("Sheet pertama tidak memiliki data (cek apakah baris pertama adalah header).");
          return;
        }

        // Normalisasi key header (mis. "Employee_ID" / "Employee Id" -> "employee_id")
        const normalizedRows = rawJson.map((row) => {
          const normalizedRow = {};
          Object.entries(row).forEach(([key, value]) => {
            normalizedRow[normalizeKey(key)] = value;
          });
          return normalizedRow;
        });

        const missingHeaders = EXPECTED_HEADERS.filter((header) => !(header in normalizedRows[0]));

        if (missingHeaders.length > 0) {
          setParseError(
            `Kolom berikut tidak ditemukan di file: ${missingHeaders.join(", ")}. Gunakan template yang disediakan agar urutan kolom sesuai.`,
          );
          return;
        }

        const seenEmployeeIdsInFile = new Set();
        const validated = normalizedRows.map((row, index) => {
          const result = validateRow(row, index, locationsByName, existingEmployeeIds);
          const employeeIdLower = result.payload.employee_id.toLowerCase();

          if (employeeIdLower && seenEmployeeIdsInFile.has(employeeIdLower)) {
            result.isValid = false;
            result.errors.push("ID Pegawai duplikat di dalam file ini");
          }
          seenEmployeeIdsInFile.add(employeeIdLower);

          return result;
        });

        setParsedRows(validated);
        setStep("preview");
      } catch {
        setParseError("Gagal membaca file. Pastikan formatnya .xlsx atau .csv yang valid.");
      }
    };

    reader.readAsArrayBuffer(file);
  }

  const validRows = parsedRows.filter((row) => row.isValid);
  const invalidRows = parsedRows.filter((row) => !row.isValid);

  async function handleSubmitImport() {
    setIsTakingLong(false);
    setIsSubmitting(true);
    setSubmitProgress({ done: 0, total: validRows.length });

    const nextResults = [];

    for (const row of validRows) {
      try {
        await axiosInstance.post("/auth/register", {
          employee_id: row.payload.employee_id,
          name: row.payload.name,
          email: row.payload.email,
          password: row.payload.password,
          role: row.payload.role,
          phone: row.payload.phone,
          position: row.payload.position,
          default_location_id: row.payload.default_location_id,
        });

        nextResults.push({
          rowNumber: row.rowNumber,
          name: row.payload.name,
          success: true,
          message: "Berhasil dibuat",
        });
      } catch (err) {
        const message = err?.response?.data?.message || err?.message || "Gagal membuat user";
        nextResults.push({
          rowNumber: row.rowNumber,
          name: row.payload.name,
          success: false,
          message,
        });
      }

      setSubmitProgress((current) => ({ ...current, done: current.done + 1 }));
    }

    setResults(nextResults);
    setStep("result");
    setIsSubmitting(false);
    setIsTakingLong(false);
  }

  function handleFinish() {
    const successCount = results.filter((r) => r.success).length;
    resetState();
    onClose();
    if (successCount > 0) onImportDone();
  }

  return (
    <>
      {isSubmitting && (
        <ImportLoadingOverlay done={submitProgress.done} total={submitProgress.total} isTakingLong={isTakingLong} />
      )}

      <Modal show={show} onHide={handleClose} size="xl" centered scrollable backdrop={isSubmitting ? "static" : true}>
        <Modal.Header closeButton={!isSubmitting}>
          <Modal.Title
            className="header-font fw-bold d-flex align-items-center gap-2"
            style={{ color: "var(--airmail-ink)" }}
          >
            <FileSpreadsheet size={20} />
            Import User dari Excel
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <div
            className="d-flex flex-wrap align-items-center gap-3 mb-4 pb-3"
            style={{ borderBottom: "1px solid var(--airmail-pale)" }}
          >
            <StepBadge active={step === "select"} done={step !== "select"}>
              1. Pilih File
            </StepBadge>
            <span style={{ opacity: 0.3 }}>→</span>
            <StepBadge active={step === "preview"} done={step === "result"}>
              2. Periksa Data
            </StepBadge>
            <span style={{ opacity: 0.3 }}>→</span>
            <StepBadge active={step === "result"} done={false}>
              3. Hasil Import
            </StepBadge>
          </div>

          {step === "select" && (
            <div className="text-center py-4">
              <p
                className="body-font mb-3"
                style={{
                  color: "var(--airmail-ink)",
                  opacity: 0.7,
                  fontSize: "0.88rem",
                }}
              >
                Unggah file Excel (.xlsx) berisi data user yang akan dibuat. Kolom wajib:{" "}
                <strong>{EXPECTED_HEADERS.join(", ")}</strong>.
              </p>

              <div className="d-flex flex-column flex-sm-row justify-content-center gap-2 mb-3">
                <Button
                  variant="outline-secondary"
                  className="d-inline-flex align-items-center justify-content-center gap-2"
                  onClick={downloadTemplate}
                >
                  <Download size={15} />
                  Download Template
                </Button>

                <Button
                  onClick={() => fileInputRef.current?.click()}
                  className="d-inline-flex align-items-center justify-content-center gap-2"
                  style={{
                    backgroundColor: "var(--airmail-mid)",
                    borderColor: "var(--airmail-mid)",
                  }}
                >
                  <Upload size={15} />
                  Pilih File Excel
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="d-none"
                onChange={handleFileChange}
              />

              {fileName && !parseError && <p className="small text-muted mb-0">File terakhir dipilih: {fileName}</p>}

              {parseError && (
                <Alert variant="danger" className="text-start mt-3 mb-0">
                  <AlertTriangle size={15} className="me-2" />
                  {parseError}
                </Alert>
              )}

              <Alert
                variant="light"
                className="text-start mt-4 mb-0"
                style={{
                  backgroundColor: "var(--airmail-pale)",
                  border: "none",
                }}
              >
                <div className="fw-semibold mb-1" style={{ color: "var(--airmail-ink)", fontSize: "0.82rem" }}>
                  Catatan kolom:
                </div>
                <ul
                  className="mb-0 ps-3"
                  style={{
                    color: "var(--airmail-ink)",
                    opacity: 0.75,
                    fontSize: "0.78rem",
                  }}
                >
                  <li>
                    <code>role</code> harus salah satu dari: {ROLE_VALUES.join(", ")}
                  </li>
                  <li>
                    <code>default_location</code> diisi <strong>nama lokasi</strong> persis seperti di Manajemen Lokasi
                    (huruf besar/kecil tidak masalah)
                  </li>
                  <li>
                    <code>status</code> diisi <code>aktif</code> atau <code>nonaktif</code> (kosongkan untuk default
                    aktif)
                  </li>
                </ul>
              </Alert>
            </div>
          )}

          {step === "preview" && (
            <div>
              <div className="d-flex flex-wrap gap-3 mb-3">
                <Alert
                  variant="success"
                  className="mb-0 py-2 px-3 d-flex align-items-center gap-2"
                  style={{ fontSize: "0.84rem" }}
                >
                  <CheckCircle2 size={16} />
                  <strong>{validRows.length}</strong> baris siap diimpor
                </Alert>
                {invalidRows.length > 0 && (
                  <Alert
                    variant="danger"
                    className="mb-0 py-2 px-3 d-flex align-items-center gap-2"
                    style={{ fontSize: "0.84rem" }}
                  >
                    <AlertTriangle size={16} />
                    <strong>{invalidRows.length}</strong> baris bermasalah (tidak akan diimpor)
                  </Alert>
                )}
              </div>

              <div
                style={{
                  maxHeight: 420,
                  overflowY: "auto",
                  border: "1px solid var(--airmail-pale)",
                  borderRadius: 8,
                }}
              >
                <Table responsive size="sm" className="mb-0" style={{ fontSize: "0.8rem" }}>
                  <thead
                    style={{
                      position: "sticky",
                      top: 0,
                      backgroundColor: "var(--airmail-pale)",
                    }}
                  >
                    <tr>
                      <th>Baris</th>
                      <th>Status</th>
                      <th>ID Pegawai</th>
                      <th>Nama</th>
                      <th>Role</th>
                      <th>Lokasi</th>
                      <th>Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedRows.map((row) => (
                      <tr
                        key={row.rowNumber}
                        style={{
                          backgroundColor: row.isValid ? "transparent" : "#fff5f3",
                        }}
                      >
                        <td>{row.rowNumber}</td>
                        <td>
                          {row.isValid ? (
                            <span className="status-stamp status-stamp--done">Valid</span>
                          ) : (
                            <span className="status-stamp status-stamp--urgent">Error</span>
                          )}
                        </td>
                        <td>{row.payload.employee_id || "-"}</td>
                        <td>{row.payload.name || "-"}</td>
                        <td>{row.payload.role || "-"}</td>
                        <td>{row.payload._locationLabel}</td>
                        <td style={{ color: "#c8482a" }}>{row.errors.length > 0 ? row.errors.join("; ") : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          )}

          {step === "result" && (
            <div>
              <div className="d-flex flex-wrap gap-3 mb-3">
                <Alert variant="success" className="mb-0 py-2 px-3" style={{ fontSize: "0.84rem" }}>
                  <strong>{results.filter((r) => r.success).length}</strong> user berhasil dibuat
                </Alert>
                {results.some((r) => !r.success) && (
                  <Alert variant="danger" className="mb-0 py-2 px-3" style={{ fontSize: "0.84rem" }}>
                    <strong>{results.filter((r) => !r.success).length}</strong> user gagal dibuat
                  </Alert>
                )}
                {invalidRows.length > 0 && (
                  <Alert variant="secondary" className="mb-0 py-2 px-3" style={{ fontSize: "0.84rem" }}>
                    <strong>{invalidRows.length}</strong> baris dilewati (tidak valid)
                  </Alert>
                )}
              </div>

              <div
                style={{
                  maxHeight: 380,
                  overflowY: "auto",
                  border: "1px solid var(--airmail-pale)",
                  borderRadius: 8,
                }}
              >
                <Table responsive size="sm" className="mb-0" style={{ fontSize: "0.8rem" }}>
                  <thead
                    style={{
                      position: "sticky",
                      top: 0,
                      backgroundColor: "var(--airmail-pale)",
                    }}
                  >
                    <tr>
                      <th>Baris</th>
                      <th>Nama</th>
                      <th>Status</th>
                      <th>Keterangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result) => (
                      <tr key={result.rowNumber}>
                        <td>{result.rowNumber}</td>
                        <td>{result.name}</td>
                        <td>
                          {result.success ? (
                            <span className="status-stamp status-stamp--done">Berhasil</span>
                          ) : (
                            <span className="status-stamp status-stamp--urgent">Gagal</span>
                          )}
                        </td>
                        <td>{result.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </div>
          )}
        </Modal.Body>

        <Modal.Footer>
          {step === "select" && (
            <Button variant="light" onClick={handleClose}>
              <X size={15} className="me-1" />
              Tutup
            </Button>
          )}

          {step === "preview" && (
            <>
              <Button variant="light" onClick={resetState} disabled={isSubmitting}>
                Ganti File
              </Button>
              <Button
                onClick={handleSubmitImport}
                disabled={isSubmitting || validRows.length === 0}
                style={{
                  backgroundColor: "var(--airmail-mid)",
                  borderColor: "var(--airmail-mid)",
                }}
              >
                {isSubmitting ? "Mengimpor..." : `Impor ${validRows.length} User`}
              </Button>
            </>
          )}

          {step === "result" && (
            <Button
              onClick={handleFinish}
              style={{
                backgroundColor: "var(--airmail-mid)",
                borderColor: "var(--airmail-mid)",
              }}
            >
              Selesai
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </>
  );
}
