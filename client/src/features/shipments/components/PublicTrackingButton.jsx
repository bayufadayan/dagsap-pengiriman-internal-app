import { PackageSearch } from "lucide-react";

import styles from "./PublicTrackingButton.module.css";

export default function PublicTrackingButton({ onClick }) {
  return (
    <button
      type="button"
      className={styles.button}
      onClick={onClick}
      aria-label="Cari atau lacak kiriman"
    >
      <PackageSearch size={17} />
      <span>Cari / Track kiriman</span>
    </button>
  );
}
