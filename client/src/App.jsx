import { BrowserRouter } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import AppRoutes from "./routes/index.jsx";
import ServerErrorPage from "@/pages/Error/ServerErrorPage.jsx";
import "./App.css";

function App() {
  return (
    <ErrorBoundary
      FallbackComponent={ServerErrorPage}
      onReset={() => window.location.reload()}
    >
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
