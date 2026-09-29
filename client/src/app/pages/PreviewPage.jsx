import { useAuth } from "@/features/auth/context/AuthContext";

export default function PreviewPage() {
  const { user } = useAuth();

  return (
    <main className="container py-5">
      <h1>Berhasil masuk</h1>
      <p>Halo, {user.name}. Ini halaman sementara untuk menguji login.</p>
    </main>
  );
}
