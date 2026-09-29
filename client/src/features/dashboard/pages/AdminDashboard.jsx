import { useAuth } from "@/features/auth/context/AuthContext";

export default function AdminDashboardPage() {
  const { user } = useAuth();

  return (
    <main className="container py-5">
      <h1>Berhasil masuk ADMIN</h1>
      <p>Halo, {user.name}. Ini halaman sementara untuk menguji login.</p>
    </main>
  );
}
