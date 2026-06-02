import AppSidebar from "@/components/shared/sidebar/AppSidebar";
import driverNavigation from "@/lib/constants/driverNavigation";

export default function DriverDesktopSidebar() {
  return (
    <AppSidebar
      navigation={driverNavigation}
      username="Bayu Fadayan"
      role="Driver"
    />
  );
}