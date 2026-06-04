// import { useCallback, useMemo, useState } from "react";
// import { Alert, Form, Spinner } from "react-bootstrap";
// import { ArrowLeft, Box, CheckCircle2, Keyboard, ScanLine } from "lucide-react";
// import { useNavigate } from "react-router-dom";

// import DriverMobileLayout from "@/layouts/DriverMobileLayout";
// import QrScannerPanel from "@/components/features/driver/QrScannerPanel";
// import { useDriverTasksQuery, useScanDriverItemMutation } from "@/hooks/queries/useDriverQueries";
// import {
//   extractItemCodeFromQr,
//   formatLocation,
//   getApiErrorMessage,
// } from "@/lib/utils/driverMapper";
// import useDriverScanStore from "@/stores/driverScanStore";

// const SCAN_MODES = [
//   { label: "Validasi", value: "VALIDATE" },
//   { label: "Pickup", value: "PICKUP" },
//   { label: "Delivery", value: "DELIVERY" },
// ];

// export default function ScanDriverPage() {
//   const navigate = useNavigate();

//   const [manualCode, setManualCode] = useState("");
//   const [scanMode, setScanMode] = useState("VALIDATE");
//   const [feedback, setFeedback] = useState({ type: "", message: "" });

//   const selectedAssignmentId = useDriverScanStore((state) => state.assignmentId);
//   const setAssignmentId = useDriverScanStore((state) => state.setAssignmentId);
//   const addItemCode = useDriverScanStore((state) => state.addItemCode);
//   const lastScanResult = useDriverScanStore((state) => state.lastScanResult);
//   const setLastScanResult = useDriverScanStore((state) => state.setLastScanResult);

//   const { data: tasks = [], isLoading: isLoadingTasks } = useDriverTasksQuery();
//   const scanMutation = useScanDriverItemMutation();

//   const selectedTask = useMemo(
//     () => tasks.find((task) => task.assignmentId === selectedAssignmentId) || null,
//     [tasks, selectedAssignmentId],
//   );

//   const handleScan = useCallback(
//     (rawValue) => {
//       if (scanMutation.isPending) return;

//       if (!selectedAssignmentId) {
//         setFeedback({
//           type: "danger",
//           message: "Pilih tugas terlebih dahulu sebelum scan.",
//         });
//         return;
//       }

//       const itemCode = extractItemCodeFromQr(rawValue);

//       if (!itemCode) {
//         setFeedback({
//           type: "danger",
//           message: "Kode QR tidak valid.",
//         });
//         return;
//       }

//       scanMutation.mutate(
//         {
//           assignmentId: selectedAssignmentId,
//           payload: {
//             item_code: itemCode,
//             scan_type: scanMode,
//             notes: `Scan ${scanMode} dari halaman scan driver.`,
//           },
//         },
//         {
//           onSuccess: (response) => {
//             const scannedCode = response.data?.item?.item_code || itemCode;

//             addItemCode(scannedCode);
//             setLastScanResult(response.data);
//             setManualCode("");

//             setFeedback({
//               type: "success",
//               message: `Barang ${scannedCode} berhasil discan.`,
//             });
//           },
//           onError: (error) => {
//             setFeedback({
//               type: "danger",
//               message: getApiErrorMessage(error, "Gagal validasi scan barang."),
//             });
//           },
//         },
//       );
//     },
//     [addItemCode, scanMode, scanMutation, selectedAssignmentId, setLastScanResult],
//   );

//   function handleManualSubmit(event) {
//     event.preventDefault();
//     handleScan(manualCode);
//   }

//   return (
//     <DriverMobileLayout hideBottomNav>
//       <div className="min-vh-100 bg-white">
//         <div
//           className="px-3 px-lg-4 py-3 py-lg-4 mx-auto d-flex flex-column min-vh-100"
//           style={{ maxWidth: 1440 }}
//         >
//           <header className="d-flex align-items-center justify-content-between gap-3 pb-3">
//             <button
//               type="button"
//               className="btn btn-light border rounded-4 d-flex align-items-center justify-content-center flex-shrink-0"
//               onClick={() => navigate(-1)}
//               style={{ width: 48, height: 48 }}
//             >
//               <ArrowLeft size={22} />
//             </button>

//             <div className="text-center flex-grow-1">
//               <h1 className="h4 fw-bold mb-1">Scan Barang</h1>
//               <p className="text-secondary mb-0 d-none d-sm-block">
//                 Pilih tugas, lalu scan QR barang.
//               </p>
//             </div>

//             <div style={{ width: 48 }} />
//           </header>

//           {feedback.message && (
//             <Alert
//               variant={feedback.type}
//               className="rounded-4"
//               dismissible
//               onClose={() => setFeedback({ type: "", message: "" })}
//             >
//               {feedback.message}
//             </Alert>
//           )}

//           <main className="flex-grow-1 d-flex flex-column">
//             <div className="row g-3 g-xl-4 flex-grow-1">
//               <div className="col-12 col-xl-8 col-xxl-9 d-flex flex-column">
//                 <QrScannerPanel
//                   isActive={Boolean(selectedAssignmentId)}
//                   onDetected={handleScan}
//                   height={460}
//                   className="flex-grow-1"
//                 />
//               </div>

//               <aside className="col-12 col-xl-4 col-xxl-3 d-flex flex-column">
//                 <section className="bg-white border rounded-4 p-3 p-lg-4 shadow-sm h-100 d-flex flex-column gap-3">
//                   <div className="border rounded-4 p-3 d-flex align-items-center gap-3">
//                     <div
//                       className="rounded-4 bg-primary text-white d-flex align-items-center justify-content-center flex-shrink-0"
//                       style={{ width: 58, height: 58 }}
//                     >
//                       <ScanLine size={30} />
//                     </div>

//                     <div className="flex-grow-1 overflow-hidden">
//                       <div className="small text-secondary">Mode Scan</div>
//                       <div className="fs-5 fw-bold text-primary text-truncate">Kamera QR</div>
//                       <div className="small text-secondary">
//                         {selectedTask ? selectedTask.shipmentCode : "Belum pilih tugas"}
//                       </div>
//                     </div>
//                   </div>

//                   <Form.Group>
//                     <Form.Label className="small fw-semibold text-secondary">Tugas</Form.Label>
//                     <Form.Select
//                       value={selectedAssignmentId}
//                       disabled={isLoadingTasks}
//                       onChange={(event) => setAssignmentId(event.target.value)}
//                     >
//                       <option value="">Pilih tugas aktif</option>

//                       {tasks.map((task) => (
//                         <option key={task.assignmentId} value={task.assignmentId}>
//                           {task.shipmentCode} — {task.title}
//                         </option>
//                       ))}
//                     </Form.Select>
//                   </Form.Group>

//                   <Form.Group>
//                     <Form.Label className="small fw-semibold text-secondary">Tipe Scan</Form.Label>
//                     <Form.Select
//                       value={scanMode}
//                       onChange={(event) => setScanMode(event.target.value)}
//                     >
//                       {SCAN_MODES.map((mode) => (
//                         <option key={mode.value} value={mode.value}>
//                           {mode.label}
//                         </option>
//                       ))}
//                     </Form.Select>
//                   </Form.Group>

//                   {selectedTask && (
//                     <div className="border rounded-4 p-3 bg-light">
//                       <div className="small text-secondary">Tujuan berikutnya</div>
//                       <div className="fw-bold">{selectedTask.currentDestination}</div>
//                       <div className="small text-secondary">
//                         {formatLocation(selectedTask.currentLocation)}
//                       </div>
//                     </div>
//                   )}

//                   <Form onSubmit={handleManualSubmit}>
//                     <div className="d-flex align-items-center gap-2 mb-2">
//                       <Keyboard size={18} className="text-secondary" />
//                       <div className="fw-bold">Input Manual</div>
//                     </div>

//                     <Form.Control
//                       value={manualCode}
//                       onChange={(event) => setManualCode(event.target.value)}
//                       placeholder="Masukkan kode barang"
//                       className="mb-2"
//                     />

//                     <button
//                       type="submit"
//                       className="btn btn-primary rounded-3 w-100 fw-semibold"
//                       disabled={scanMutation.isPending || !selectedAssignmentId}
//                     >
//                       {scanMutation.isPending ? (
//                         <>
//                           <Spinner size="sm" className="me-2" />
//                           Memvalidasi...
//                         </>
//                       ) : (
//                         "Validasi Manual"
//                       )}
//                     </button>
//                   </Form>

//                   {lastScanResult && (
//                     <div className="alert alert-success rounded-4 mb-0">
//                       <div className="d-flex align-items-start gap-2">
//                         <CheckCircle2 size={20} className="flex-shrink-0 mt-1" />

//                         <div>
//                           <div className="fw-bold">Scan terakhir berhasil</div>
//                           <div className="small">
//                             {lastScanResult.item?.item_code} — {lastScanResult.item?.item_name}
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   )}

//                   <div className="small text-secondary mt-auto">
//                     <Box size={16} className="me-1" />
//                     Scan di sini hanya mencatat scan barang. Untuk menyelesaikan pickup/delivery,
//                     buka detail tugas dan tekan tombol konfirmasi.
//                   </div>
//                 </section>
//               </aside>
//             </div>
//           </main>
//         </div>
//       </div>
//     </DriverMobileLayout>
//   );
// }

export default function ScanDriverPage() {
  return (
    <div>ScanDriverPage</div>
  )
}
