import { useAuth } from "@/features/auth/context/AuthContext";

export default function UserDashboardPage() {
  const { user } = useAuth();

  return (
    <main className="container py-5">
      <h1>Berhasil masuk USER</h1>
      <p>Halo, {user.name}. Ini halaman sementara untuk menguji login.</p>
    </main>
  );
}
