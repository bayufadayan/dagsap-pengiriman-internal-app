import "./App.css";

import AppProviders from "./app/providers";
import AppRoutes from "./app/routes";
import StagingBadge from "./components/ui/StagingBadge";

function App() {
  return (
    <AppProviders>
      <AppRoutes />
      {import.meta.env.VITE_APP_ENV === "staging" && <StagingBadge />}
    </AppProviders>
  );
}

export default App;
