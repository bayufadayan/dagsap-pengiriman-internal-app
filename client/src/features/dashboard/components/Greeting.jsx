import styles from "../dashboard.module.css";
import cn from "@/utils/cn";

export default function Greeting() {
  return (
    <div>
      <p className={cn(styles.greetingSmallText, "body-font mb-0")}>Halo,</p>
      <h1 className={cn(styles.greetingUsername, "header-font fw-bold mb-0")}>Bayu Pratama</h1>
    </div>
  );
}
