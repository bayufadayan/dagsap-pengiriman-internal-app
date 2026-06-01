import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";

export default function AdminLayout({ title = "Dashboard", children }) {
  return (
    <div className="d-flex min-vh-100 ">
      <AdminSidebar />

      <div className="grow d-flex flex-column w-100 min-vh-100">
        <AdminTopbar title={title} />

        <main className="flex-grow-1 overflow-auto p-4">{children}</main>
      </div>
    </div>
  );
}
