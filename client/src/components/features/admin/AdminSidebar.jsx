import AppSidebar from "@/components/shared/sidebar/AppSidebar";
import adminNavigation from "@/lib/constants/adminNavigation";

export default function AdminSidebar() {
  return (
    <AppSidebar
      navigation={adminNavigation}
      username="Bayu Fadayan"
      role="Administrator"
      grouped
    />
  );
}