import styles from "../dashboard.module.css";
import cn from "@/utils/cn";

export default function StatusStamp({ label, variant = "pending" }) {
  return <span className={cn(styles.statusStamp, styles[variant])}>{label}</span>;
}
