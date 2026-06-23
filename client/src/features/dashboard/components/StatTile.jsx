import styles from "../dashboard.module.css";
import cn from "@/utils/cn";

export default function StatTile({ value, label }) {
  return (
    <div className={cn(styles.statTile, "flex-fill text-center header-font")}>
      <div className={styles.statTileValue}>{value}</div>
      <div className={styles.statTileLabel}>{label}</div>
    </div>
  );
}
