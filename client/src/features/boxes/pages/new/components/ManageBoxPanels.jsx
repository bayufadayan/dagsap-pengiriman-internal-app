import {
  AlertTriangle,
  ArrowDownToLine,
  Box,
  Boxes,
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  Inbox,
  Info,
  LockKeyhole,
  LoaderCircle,
  PackageCheck,
  PackagePlus,
  Route,
  Search,
  Truck,
  Unlock,
  UserRoundCheck,
  X,
} from "lucide-react";
import { useState } from "react";

import BoxCard from "./BoxCard";
import { DriverAvatar, DriverPool } from "./DriverRoster";
import styles from "../PicManageBoxPage.module.css";

function getTodayInputDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatRangeDate(value) {
  if (!value) return "Semua";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function isBoxWithinDateRange(box, dateFrom, dateTo) {
  if (!dateFrom && !dateTo) return true;
  const boxDate = String(box?.box_date || "").slice(0, 10);
  if (!boxDate) return false;
  if (dateFrom && boxDate < dateFrom) return false;
  if (dateTo && boxDate > dateTo) return false;
  return true;
}

function StatCard({ icon: Icon, label, value, helper, tone = "blue" }) {
  return (
    <article className={`${styles.statCard} ${styles[`statCard${tone}`]}`}>
      <div className={styles.statIcon}>
        <Icon size={20} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        {helper && <small>{helper}</small>}
      </div>
    </article>
  );
}

function SectionHeader({ title, description, count, icon: Icon, action }) {
  return (
    <div className={styles.sectionHeadingRow}>
      <div className={styles.sectionHeadingWithIcon}>
        {Icon && (
          <span>
            <Icon size={17} />
          </span>
        )}
        <div>
          <h2 className={styles.sectionTitle}>{title}</h2>
          {description && <p className={styles.sectionDescription}>{description}</p>}
        </div>
      </div>
      <div className={styles.sectionHeaderActions}>
        {action}
        {typeof count === "number" && <span className={styles.countPill}>{count} box</span>}
      </div>
    </div>
  );
}

function BoxSection({
  title,
  description,
  boxes,
  icon,
  onBoxClick,
  showAssignAction = false,
  onAssignDriver,
  onAssignBlocked,
  onCancelAssignment,
  showShipmentAction = false,
  onAddShipment,
  showViewShipmentAction = false,
  onViewShipments,
  showIncomingActions = false,
  onUnloadShipments,
  highlightCards = false,
  showMoreMenu = false,
  showDestinationAction = false,
  onBoxAction,
  highlightedBoxId = "",
  headerAction,
  footer,
}) {
  return (
    <section className={styles.boxSection}>
      <SectionHeader
        title={title}
        description={description}
        count={boxes.length}
        icon={icon}
        action={headerAction}
      />
      <div className={styles.boxGrid}>
        {boxes.map((item) => (
          <BoxCard
            key={item.id}
            box={item}
            onClick={onBoxClick}
            showAssignAction={showAssignAction}
            onAssignDriver={onAssignDriver}
            onAssignBlocked={onAssignBlocked}
            onCancelAssignment={onCancelAssignment}
            showShipmentAction={showShipmentAction}
            onAddShipment={onAddShipment}
            showViewShipmentAction={showViewShipmentAction}
            onViewShipments={onViewShipments}
            showIncomingActions={showIncomingActions}
            onUnloadShipments={onUnloadShipments}
            highlighted={highlightCards || item.status === "arrived"}
            newlyCreated={item.id === highlightedBoxId}
            showMoreMenu={showMoreMenu}
            showDestinationAction={showDestinationAction}
            onBoxAction={onBoxAction}
          />
        ))}
      </div>
      {boxes.length === 0 && <div className={styles.boxEmptyState}>Belum ada box pada bagian ini.</div>}
      {footer}
    </section>
  );
}

export function LocationPanel({
  boxes,
  onCreateBox,
  onRefresh,
  searchValue,
  onSearchChange,
  onBoxAction,
  onViewBoxHistory,
  onBoxClick,
  onAssignDriver,
  onAssignBlocked,
  onCancelAssignment,
  enableDriverAssignment = false,
  onOpenShipmentQueue,
  shipmentQueueCount,
  recentlyCreatedBoxId = "",
  isLoading = false,
  errorMessage = "",
}) {
  const today = getTodayInputDate();
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const normalizedSearch = searchValue.trim().toLowerCase();
  const filteredActiveBoxes = boxes.active
    .filter((box) =>
      [box.code, box.name, box.status, box.destination]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedSearch)),
    )
    .filter((box) => isBoxWithinDateRange(box, dateFrom, dateTo))
    .sort((firstBox, secondBox) => {
      const getPriority = (box) => {
        if (box.status === "locked" && box.driverTripId) return 0;
        if (box.status === "locked") return 1;
        return 2;
      };

      return getPriority(firstBox) - getPriority(secondBox);
    });
  const filteredPickedUpBoxes = boxes.pickedUp.filter((box) => isBoxWithinDateRange(box, dateFrom, dateTo));
  const filteredCompletedBoxes = boxes.completed.filter((box) => isBoxWithinDateRange(box, dateFrom, dateTo));
  const dateRangeLabel =
    dateFrom || dateTo ? `${formatRangeDate(dateFrom)} - ${formatRangeDate(dateTo)}` : "Semua tanggal";

  return (
    <div className={styles.panelStack}>
      <div className={styles.statsGridThree}>
        <StatCard icon={Boxes} label="Box aktif" value={boxes.active.length} />
        <StatCard
          icon={Unlock}
          label="Box terbuka"
          value={boxes.active.filter((item) => item.status === "open").length}
          tone="pale"
        />
        <StatCard icon={Truck} label="Dalam perjalanan" value={boxes.pickedUp.length} tone="warm" />
      </div>

      <div className={styles.locationToolbar}>
        <div className={styles.locationFilterGroup}>
          <label className={styles.locationSearch}>
            <Search size={16} />
            <input
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Cari kode atau nama box..."
              aria-label="Cari box operasional"
            />
          </label>

          <details className={styles.dateRangeFilter}>
            <summary>
              <CalendarRange size={16} />
              <span>{dateRangeLabel}</span>
              <ChevronDown size={15} />
            </summary>
            <div className={styles.dateRangePopover}>
              <div className={styles.dateRangeInputs}>
                <label>
                  <span>Dari tanggal</span>
                  <input
                    type="date"
                    value={dateFrom}
                    max={dateTo || undefined}
                    onChange={(event) => setDateFrom(event.target.value)}
                  />
                </label>
                <label>
                  <span>Sampai tanggal</span>
                  <input
                    type="date"
                    value={dateTo}
                    min={dateFrom || undefined}
                    onChange={(event) => setDateTo(event.target.value)}
                  />
                </label>
              </div>
              <div className={styles.dateRangeQuickActions}>
                <button type="button" onClick={() => { setDateFrom(""); setDateTo(""); }}>
                  Semua tanggal
                </button>
                <button type="button" onClick={() => { setDateFrom(today); setDateTo(today); }}>
                  Hari ini
                </button>
              </div>
            </div>
          </details>
        </div>
        <div className={styles.locationToolbarActions}>
          <button type="button" className={styles.createBoxButton} onClick={onCreateBox}>
            <PackagePlus size={16} />
            Buat Box Baru
          </button>
        </div>
      </div>

      {isLoading && (
        <div className={styles.locationDataState}>
          <LoaderCircle size={24} className="spin" />
          <strong>Memuat daftar box lokasi...</strong>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className={`${styles.locationDataState} ${styles.locationDataStateError}`}>
          <AlertTriangle size={24} />
          <strong>Daftar box gagal dimuat</strong>
          <span>{errorMessage}</span>
          <button type="button" onClick={onRefresh}>
            Coba lagi
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && (
        <BoxSection
          title="Box operasional"
          boxes={filteredActiveBoxes}
          icon={Box}
          onBoxClick={onBoxClick}
          showAssignAction={enableDriverAssignment}
          onAssignDriver={onAssignDriver}
          onAssignBlocked={onAssignBlocked}
          onCancelAssignment={onCancelAssignment}
          showShipmentAction
          onAddShipment={onOpenShipmentQueue}
          onViewShipments={onBoxClick}
          showMoreMenu
          showDestinationAction={enableDriverAssignment}
          onBoxAction={onBoxAction}
          highlightedBoxId={recentlyCreatedBoxId}
          headerAction={
            <button type="button" className={styles.queueTriggerButton} onClick={() => onOpenShipmentQueue(null)}>
              <Inbox size={16} />
              Antrean Shipment
              <span>{shipmentQueueCount}</span>
            </button>
          }
        />
      )}
      {!isLoading && !errorMessage && (
        <BoxSection
          title="Dalam perjalanan"
          boxes={filteredPickedUpBoxes}
          icon={Truck}
          onBoxClick={onBoxClick}
          showViewShipmentAction
          onViewShipments={onBoxClick}
          showMoreMenu
          showDestinationAction={enableDriverAssignment}
          onBoxAction={onBoxAction}
        />
      )}
      {!isLoading && !errorMessage && (
        <BoxSection
          title="Box selesai"
          boxes={filteredCompletedBoxes}
          icon={CheckCircle2}
          onBoxClick={onBoxClick}
          showViewShipmentAction
          onViewShipments={onBoxClick}
          showMoreMenu
          showDestinationAction={enableDriverAssignment}
          onBoxAction={onBoxAction}
          footer={
            <div className={styles.boxHistoryLinkRow}>
              <button type="button" className={styles.boxHistoryLink} onClick={onViewBoxHistory}>
                Lihat seluruh riwayat box selesai
              </button>
            </div>
          }
        />
      )}
    </div>
  );
}

export function IncomingPanel({
  boxes,
  onBoxClick,
  onUnloadShipments,
  isLoading = false,
  errorMessage = "",
  onRefresh,
}) {
  const inTransitBoxes = boxes.arriving.filter((box) => box.status === "in_transit");
  const arrivedBoxes = boxes.arriving.filter((box) => box.status === "arrived");
  const activeIncomingBoxes = [...arrivedBoxes, ...inTransitBoxes];

  return (
    <div className={styles.panelStack}>
      <div className={styles.statsGridTwo}>
        <StatCard
          icon={ArrowDownToLine}
          label="Dalam perjalanan"
          value={inTransitBoxes.length}
          helper="Menuju lokasi Anda hari ini"
        />
        <StatCard
          icon={PackageCheck}
          label="Box diterima hari ini"
          value={boxes.completed.length}
          helper="Sudah diverifikasi PIC"
          tone="pale"
        />
      </div>

      {isLoading && (
        <div className={styles.locationDataState}>
          <LoaderCircle size={24} className="spin" />
          <strong>Memuat daftar box masuk...</strong>
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className={`${styles.locationDataState} ${styles.locationDataStateError}`}>
          <AlertTriangle size={24} />
          <strong>Daftar box masuk gagal dimuat</strong>
          <span>{errorMessage}</span>
          <button type="button" onClick={onRefresh}>
            Coba lagi
          </button>
        </div>
      )}

      {!isLoading && !errorMessage && (
        <div className={styles.incomingLists}>
          <BoxSection
            title="Sedang menuju lokasi"
            description="Pantau box yang sedang menuju atau telah sampai di lokasi Anda."
            boxes={activeIncomingBoxes}
            icon={Truck}
            onBoxClick={onBoxClick}
            showIncomingActions
            onViewShipments={onBoxClick}
            onUnloadShipments={onUnloadShipments}
          />
          <BoxSection
            title="Sudah diterima"
            description="Box yang sudah diperiksa dan dikonfirmasi oleh PIC."
            boxes={boxes.completed}
            icon={CheckCircle2}
            onBoxClick={onBoxClick}
            showIncomingActions
            onViewShipments={onBoxClick}
            onUnloadShipments={onUnloadShipments}
          />
        </div>
      )}
    </div>
  );
}

function PlottingBoard({
  driver,
  boxIds,
  boxesById,
  onDropBox,
  onRemoveBox,
  onRemoveDriver,
  onCancelAssignment,
  onBoxClick,
  onDragStart,
}) {
  const driverNameParts = String(driver.name || "Driver")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const firstDriverName = driverNameParts[0] || "Driver";
  const remainingDriverName = driverNameParts.slice(1).join(" ");

  return (
    <section
      className={`${styles.plottingBoard} ${boxIds.length === 0 ? styles.plottingBoardEmpty : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        event.currentTarget.classList.add(styles.plottingBoardOver);
      }}
      onDragLeave={(event) => event.currentTarget.classList.remove(styles.plottingBoardOver)}
      onDrop={(event) => {
        event.preventDefault();
        event.currentTarget.classList.remove(styles.plottingBoardOver);
        onDropBox(event.dataTransfer.getData("text/plain"), driver.id);
      }}
    >
      <div className={styles.plottingDriverHeader}>
        <DriverAvatar driver={driver} />
        <div>
          <h3 className={styles.plottingDriverName}>
            <span>{firstDriverName}</span>
            {remainingDriverName && <span>{remainingDriverName}</span>}
          </h3>
        </div>
        <span className={styles.plottingBoxCount}>{boxIds.length} box</span>
        {boxIds.length === 0 && (
          <button
            type="button"
            className={styles.removePlottingDriver}
            onClick={() => onRemoveDriver(driver.id)}
            aria-label={`Tutup area penugasan ${driver.name}`}
            title="Tutup area penugasan"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {boxIds.length === 0 ? (
        <div className={styles.dropHint}>
          <ArrowDownToLine size={24} />
          <strong>Letakkan box di sini</strong>
          <span>Tarik box yang siap dijemput ke area driver ini.</span>
        </div>
      ) : (
        <div className={styles.plottedBoxes}>
          {boxIds.map((boxId) => {
            const item = boxesById[boxId];
            if (!item) return null;

            return (
              <div key={boxId} className={styles.plottedBoxWrap}>
                <BoxCard
                  box={item}
                  compact
                  draggable={!item.driverTripId}
                  onClick={onBoxClick}
                  onDragStart={onDragStart}
                />
                <button
                  type="button"
                  className={styles.removePlottedBox}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (item.driverTripId) {
                      onCancelAssignment?.(item);
                      return;
                    }

                    onRemoveBox(boxId);
                  }}
                  aria-label={`Batalkan penugasan ${item.code}`}
                  title="Batalkan penugasan"
                >
                  <X size={13} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function AvailableBoxesPanel({ boxes, plotting, onBoxClick, onDragStart, embedded = false }) {
  const plottedBoxIds = Object.values(plotting).flat();
  const availableBoxes = boxes.filter((item) => !item.driverTripId && !plottedBoxIds.includes(item.id));
  const readyBoxes = availableBoxes.filter((item) => item.status === "locked");
  const unlockedBoxes = availableBoxes.filter((item) => item.status === "open");

  return (
    <aside className={`${styles.availableBoxesPanel} ${embedded ? styles.availableBoxesPanelEmbedded : ""}`}>
      <SectionHeader title="Box tersedia" count={availableBoxes.length} icon={Box} />
      <div className={styles.availableBoxInfo}>
        <Info size={14} />
        <span>Tarik box ke area driver untuk menugaskan.</span>
      </div>
      <div className={styles.availableGroup}>
        <h3>
          <LockKeyhole size={15} /> Siap dijemput
        </h3>
        <div className={styles.availableBoxGrid}>
          {readyBoxes.map((item) => (
            <BoxCard
              key={item.id}
              box={item}
              compact
              availableAside
              showDragHandle
              draggable
              onClick={onBoxClick}
              onDragStart={onDragStart}
            />
          ))}
          {readyBoxes.length === 0 && <div className={styles.availableGroupEmpty}>Belum ada box siap dijemput.</div>}
        </div>
      </div>
      <div className={styles.availableGroup}>
        <h3>
          <Unlock size={15} /> Belum dikunci
        </h3>
        <div className={styles.availableBoxGrid}>
          {unlockedBoxes.map((item) => (
            <BoxCard
              key={item.id}
              box={item}
              compact
              availableAside
              showDragHandle
              draggable={false}
              onClick={onBoxClick}
              onDragStart={onDragStart}
            />
          ))}
          {unlockedBoxes.length === 0 && <div className={styles.availableGroupEmpty}>Belum ada box terbuka.</div>}
        </div>
      </div>
    </aside>
  );
}

export function PlottingPanel({
  drivers,
  boxes,
  plotting,
  onAddDriver,
  onDropBox,
  onRemoveBox,
  onRemoveDriver,
  onCancelAssignment,
  onBoxClick,
  onDragStart,
}) {
  const plottedDriverIds = Object.keys(plotting);
  const plottedBoxIds = Object.values(plotting).flat();
  const availableBoxes = boxes.filter((item) => !plottedBoxIds.includes(item.id));
  const readyBoxes = availableBoxes.filter((item) => item.status === "locked");
  const boxesById = Object.fromEntries(boxes.map((item) => [item.id, item]));

  return (
    <div className={styles.panelStack}>
      <div className={styles.statsGridTwo}>
        <StatCard
          icon={LockKeyhole}
          label="Siap dijemput"
          value={readyBoxes.length}
          helper="Terkunci dan siap ditugaskan"
        />
        <StatCard
          icon={UserRoundCheck}
          label="Driver tersedia"
          value={drivers.filter((driver) => driver.status === "available").length}
          helper="Siap menerima penugasan"
          tone="pale"
        />
      </div>

      <DriverPool drivers={drivers} plottedDriverIds={plottedDriverIds} onAddDriver={onAddDriver} />

      <section>
        <SectionHeader
          title="Rencana penugasan"
          description="Tarik box dari panel kanan ke area driver yang akan membawanya."
          count={plottedDriverIds.length}
          icon={Route}
        />
        <div className={styles.plottingBoards}>
          {plottedDriverIds.map((driverId) => {
            const driver = drivers.find((item) => item.id === driverId);
            if (!driver) return null;

            return (
              <PlottingBoard
                key={driverId}
                driver={driver}
                boxIds={plotting[driverId]}
                boxesById={boxesById}
                onDropBox={onDropBox}
                onRemoveBox={onRemoveBox}
                onRemoveDriver={onRemoveDriver}
                onCancelAssignment={onCancelAssignment}
                onBoxClick={onBoxClick}
                onDragStart={onDragStart}
              />
            );
          })}
          {plottedDriverIds.length === 0 && (
            <div className={styles.plottingPlanEmpty}>Belum ada rencana penugasan.</div>
          )}
        </div>
      </section>
    </div>
  );
}
