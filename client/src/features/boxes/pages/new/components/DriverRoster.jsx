import { ArrowDown, CircleDot, Truck } from "lucide-react";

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

export default function DriverRoster({ drivers }) {
  const busyDrivers = drivers.filter((driver) => driver.status === "busy");
  const availableDrivers = drivers.filter((driver) => driver.status === "available");

  return (
    <section className={styles.driverRoster}>
      <div className={styles.asideTitleRow}>
        <div className={styles.asideIcon}>
          <Truck size={17} />
        </div>
        <div>
          <h2>Kesiapan driver</h2>
          <p>{availableDrivers.length} driver siap menerima tugas</p>
        </div>
      </div>

      <p className={styles.rosterLabel}>Sedang bertugas</p>
      <div className={styles.rosterList}>
        {busyDrivers.map((driver) => (
          <div key={driver.id} className={styles.rosterItem}>
            <DriverAvatar driver={driver} small />
            <span>
              <strong>{driver.name}</strong>
              <small>{driver.note}</small>
            </span>
            <CircleDot className={styles.busyDot} size={14} />
          </div>
        ))}
      </div>

      <p className={styles.rosterLabel}>Tersedia</p>
      <div className={styles.availableAvatars}>
        {availableDrivers.map((driver) => (
          <div key={driver.id} className={styles.availableDriver} title={`${driver.name} · ${driver.vehicle}`}>
            <DriverAvatar driver={driver} small />
            <span>{driver.name.split(" ")[0]}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
