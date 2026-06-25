import useAuthStore from "@/stores/authStore";
import styles from "../dashboard.module.css";
import cn from "@/utils/cn";

export default function Greeting() {
  const user = useAuthStore((state) => state.user);
  return (
    <div>
      <p className={cn(styles.greetingSmallText, "body-font mb-0")}>Halo,</p>
      <h1 className={cn(styles.greetingUsername, "header-font fw-bold mb-0")}>{user.name}</h1>
    </div>
  );
}
