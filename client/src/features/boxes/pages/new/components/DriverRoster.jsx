import {
  AlertTriangle,
  ArrowDown,
  Box,
  ChevronDown,
  CircleDot,
  LoaderCircle,
  MapPin,
  RefreshCcw,
  Truck,
} from "lucide-react";
import { useState } from "react";

import styles from "../PicManageBoxPage.module.css";

export function DriverAvatar({ driver, small = false }) {
  return (
    <span className={`${styles.driverAvatar} ${small ? styles.driverAvatarSmall : ""}`} aria-hidden="true">
      {driver.initials}
    </span>
  );
}

export function DriverPool({ drivers, plottedDriverIds, onAddDriver }) {
  const availableDrivers = drivers.filter(
    (driver) => driver.status === "available" && !plottedDriverIds.includes(driver.id),
  );

  return (
    <section className={styles.driverPool}>
      <div className={styles.sectionHeadingRow}>
        <div>
          <h2 className={styles.sectionTitle}>Driver tersedia</h2>
          <p className={styles.sectionDescription}>Pilih driver untuk menyiapkan area penugasan.</p>
        </div>
        <span className={styles.countPill}>{availableDrivers.length} tersedia</span>
      </div>

      <div className={styles.driverChips}>
        {availableDrivers.map((driver) => (
          <button key={driver.id} type="button" className={styles.driverChip} onClick={() => onAddDriver(driver.id)}>
            <DriverAvatar driver={driver} />
            <span>
              <strong>{driver.name}</strong>
              <small>{driver.vehicle}</small>
            </span>
            <ArrowDown className={styles.driverChipArrow} size={17} />
          </button>
        ))}

        {availableDrivers.length === 0 && (
          <div className={styles.inlineEmpty}>Semua driver yang tersedia sudah siap menerima box.</div>
        )}
      </div>
    </section>
  );
}

export default function DriverRoster({ drivers, isLoading = false, errorMessage = "", onRefresh }) {
  const [expandedDriverId, setExpandedDriverId] = useState(null);
  const busyDrivers = drivers.filter((driver) => driver.status === "busy");
  const availableDrivers = drivers.filter((driver) => driver.status === "available");

  return (
    <section className={styles.driverRoster}>
      <div className={styles.asideTitleRow}>
        <div className={styles.asideIcon}>
          <Truck size={17} />
        </div>
        <div>
          <h2>Monitoring Driver</h2>
        </div>
      </div>

      {isLoading && (
        <div className={styles.rosterState}>
          <LoaderCircle size={18} className="spin" /> Memuat driver...
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className={styles.rosterState}>
          <AlertTriangle size={18} />
          <span>{errorMessage}</span>
          <button type="button" onClick={onRefresh}><RefreshCcw size={14} /> Muat ulang</button>
        </div>
      )}

      {!isLoading && !errorMessage && (
        <>
          <p className={styles.rosterLabel}>Sedang bertugas</p>
          <div className={styles.rosterList}>
            {busyDrivers.map((driver) => {
              const isExpanded = expandedDriverId === driver.id;
              const trip = driver.activeTrip;
              const box = trip?.box;
              const boxName = box?.name?.trim();
              const origin = trip?.fromLocation?.name || "Lokasi asal belum tersedia";
              const destination = trip?.toLocation?.name || "Lokasi tujuan belum tersedia";

              return (
                <article key={driver.id} className={styles.rosterItem}>
                  <button
                    type="button"
                    className={styles.rosterItemButton}
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedDriverId((current) => (current === driver.id ? null : driver.id))}
                  >
                    <DriverAvatar driver={driver} small />
                    <span>
                      <strong>{driver.name}</strong>
                      <small>{driver.note}</small>
                    </span>
                    <CircleDot className={styles.busyDot} size={14} />
                    <ChevronDown className={isExpanded ? styles.rosterChevronOpen : ""} size={15} />
                  </button>

                  {isExpanded && (
                    <div className={styles.rosterTripDetails}>
                      <div>
                        <Box size={14} />
                        <span>
                          <small>Box yang dibawa</small>
                          <strong>{boxName || box?.code || "Data box belum tersedia"}</strong>
                          {boxName && box?.code && <small>{box.code}</small>}
                        </span>
                      </div>
                      <div>
                        <MapPin size={14} />
                        <span>
                          <small>Rute</small>
                          <strong>{origin} → {destination}</strong>
                        </span>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
            {busyDrivers.length === 0 && <div className={styles.rosterEmpty}>Belum ada driver bertugas.</div>}
          </div>

          <p className={styles.rosterLabel}>Tersedia</p>
          <div className={styles.availableAvatars}>
            {availableDrivers.map((driver) => (
              <div key={driver.id} className={styles.availableDriver} title={driver.name}>
                <DriverAvatar driver={driver} small />
                <span>{driver.name.split(" ")[0]}</span>
              </div>
            ))}
            {availableDrivers.length === 0 && <div className={styles.rosterEmpty}>Tidak ada driver tersedia.</div>}
          </div>
        </>
      )}
    </section>
  );
}
