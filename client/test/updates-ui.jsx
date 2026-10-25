import "bootstrap/dist/css/bootstrap.min.css";
import "../src/index.css";
import "./updates-ui.css";

import { AllCommunityModule } from "ag-grid-community";
import { AgGridProvider } from "ag-grid-react";
import { useEffect, useState } from "react";
import { MemoryRouter } from "react-router-dom";

import AppRoutes from "../src/app/routes";
import CreateShipmentModalProvider from "../src/components/shared/create-shipment-modal/context/CreateShipmentModalProvider";
import { AuthContext } from "../src/features/auth/context/AuthContext";

export default function UpdatesTestApp({ initialUser, entry }) {
  const [user, setUser] = useState(initialUser);
  const [requests, setRequests] = useState([]);
  const [layout, setLayout] = useState(null);
  const options = new URLSearchParams(window.location.search);
  const [width, setWidth] = useState(
    ["320", "390", "768", "1200"].includes(options.get("width")) ? options.get("width") : "1200",
  );
  const frame = options.get("frame") === "1";
  useEffect(() => {
    if (!frame) return undefined;
    function measure() {
      const body = document.querySelector(".announcement-dialog .modal-body");
      const footer = document.querySelector(".announcement-dialog .modal-footer");
      setLayout({
        width: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        height: document.documentElement.clientHeight,
        bodyHeight: body?.clientHeight,
        bodyScroll: body?.scrollHeight,
        footerBottom: footer?.getBoundingClientRect().bottom,
      });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(document.documentElement);
    const timer = window.setTimeout(measure, 1500);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [frame]);
  useEffect(() => {
    function track(event) {
      setRequests((current) => [...current, event.detail]);
    }
    window.addEventListener("spid:fixture-request", track);
    return () => window.removeEventListener("spid:fixture-request", track);
  }, []);
  const frameOptions = new URLSearchParams(options);
  frameOptions.set("frame", "1");
  if (!frame)
    return (
      <div className="updates-test-shell">
        <h1>Pengujian UI Updates (data fixture)</h1>
        <label>
          Lebar viewport
          <select value={width} onChange={(event) => setWidth(event.target.value)}>
            {[320, 390, 768, 1200].map((value) => (
              <option key={value} value={value}>
                {value}px
              </option>
            ))}
          </select>
        </label>
        <iframe
          title="UI Updates fixture"
          src={`/test/updates-ui.html?${frameOptions}`}
          style={{ width: `${width}px`, height: Number(width) <= 390 ? "640px" : "950px" }}
        />
      </div>
    );
  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        isBootstrapping: false,
        signOut: async () => setUser(null),
        updateNavigationMode: async (navigation_mode) =>
          setUser((current) => ({ ...current, navigation_mode })),
      }}
    >
      <MemoryRouter initialEntries={[entry]}>
        <CreateShipmentModalProvider>
          <AgGridProvider modules={[AllCommunityModule]}>
            <aside className="updates-test-banner">
              Data fixture terisolasi, tanpa request backend. Akun: {initialUser.name}
              {layout && <output aria-label="Ukuran layout">{JSON.stringify(layout)}</output>}
              <details>
                <summary>Log request ({requests.length})</summary>
                <output>
                  Latest: {requests.filter((request) => request.url === "/updates/latest").length}
                </output>
                <pre>{JSON.stringify(requests, null, 2)}</pre>
              </details>
            </aside>
            <AppRoutes />
          </AgGridProvider>
        </CreateShipmentModalProvider>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}
