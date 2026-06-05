import { useState } from "react";

import AdminSidebar from "@/components/features/admin/AdminSidebar";
import AdminTopbar from "@/components/features/admin/AdminTopbar";

export default function AdminLayout({ title = "Dashboard", children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  function openSidebar() {
    setIsSidebarOpen(true);
  }

  function closeSidebar() {
    setIsSidebarOpen(false);
  }

  return (
    <div className="d-flex min-vh-100">
      <AdminSidebar isMobileOpen={isSidebarOpen} onClose={closeSidebar} />

      <div className="grow d-flex flex-column w-100 min-vh-100">
        <AdminTopbar title={title} onOpenSidebar={openSidebar} />

        <main className="flex-grow-1 overflow-auto p-4">{children}</main>
      </div>
    </div>
  );
}
