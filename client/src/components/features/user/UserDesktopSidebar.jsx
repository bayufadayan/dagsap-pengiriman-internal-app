import AppSidebar from "@/components/shared/sidebar/AppSidebar";
import userNavigation from "@/lib/constants/userNavigation";

export default function UserDesktopSidebar() {
  return (
    <AppSidebar
      navigation={userNavigation}
      username="Bayu Fadayan"
      role="User"
    />
  );
}