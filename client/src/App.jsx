import { BrowserRouter } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import AppRoutes from "./routes/index.jsx";
import ServerErrorPage from "@/pages/error/ServerErrorPage.jsx";
import { AllCommunityModule } from "ag-grid-community";
import { AgGridProvider } from "ag-grid-react";
import "./App.css";

const modules = [AllCommunityModule];

function App() {
  return (
    <AgGridProvider modules={modules}>
      <ErrorBoundary FallbackComponent={ServerErrorPage} onReset={() => window.location.reload()}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ErrorBoundary>
    </AgGridProvider>
  );
}

export default App;
