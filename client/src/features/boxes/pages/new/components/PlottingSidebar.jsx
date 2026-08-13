import { AvailableBoxesPanel } from "./ManageBoxPanels";
import styles from "../PicManageBoxPage.module.css";

export default function PlottingSidebar({ boxes, plotting, onBoxClick, onDragStart }) {
  return (
    <aside className={styles.plottingSidebar} aria-label="Box tersedia untuk plotting">
      <AvailableBoxesPanel
        boxes={boxes}
        plotting={plotting}
        onBoxClick={onBoxClick}
        onDragStart={onDragStart}
        embedded
      />
    </aside>
  );
}

