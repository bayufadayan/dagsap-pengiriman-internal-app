import "bootstrap/dist/css/bootstrap.min.css";
import "../src/index.css";
import "./history-ui.css";

import { Link, useSearchParams } from "react-router-dom";

import { AuthContext } from "../src/features/auth/context/AuthContext";
import BoxHistoryPage from "../src/features/history/pages/BoxHistoryPage";
import CourierHistoryPage from "../src/features/history/pages/CourierHistoryPage";
import TripHistoryPage from "../src/features/history/pages/TripHistoryPage";

export default function HistoryTestApp() {
  const [search, setSearch] = useSearchParams();
  const screen = search.get("screen") || "boxes";
  const frame = search.has("frame");
  const width = Number(search.get("width")) || 1200;
  if (!frame)
    return (
      <div className="test-controls">
        <h1>Pratinjau pengujian riwayat (data fixture)</h1>
        <nav>
          <Link to="?screen=boxes">Box</Link>
          <Link to="?screen=trips">Trip</Link>
          <Link to="?screen=courier">Courier</Link>
        </nav>
        <label>
          Lebar viewport{" "}
          <select
            value={width}
            onChange={(event) => setSearch({ screen, width: event.target.value })}
          >
            {[320, 360, 390, 768, 1200].map((value) => (
              <option key={value} value={value}>
                {value}px
              </option>
            ))}
          </select>
        </label>
        <iframe
          title="Halaman riwayat pengujian"
          width={width}
          height="1000"
          src={`/test/history-ui.html?frame=1&screen=${screen}`}
        />
      </div>
    );
  return (
    <AuthContext.Provider
      value={{
        user: {
          id: "fixture",
          roles: ["driver", "pic", "courier"],
          driver_access: "executive_driver",
        },
      }}
    >
      <main className="test-page">
        {screen === "trips" ? (
          <TripHistoryPage />
        ) : screen === "courier" ? (
          <CourierHistoryPage />
        ) : (
          <BoxHistoryPage />
        )}
      </main>
    </AuthContext.Provider>
  );
}
