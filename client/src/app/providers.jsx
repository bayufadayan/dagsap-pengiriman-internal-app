import { AllCommunityModule } from "ag-grid-community";
import { AgGridProvider } from "ag-grid-react";
import { ErrorBoundary } from "react-error-boundary";
import { BrowserRouter } from "react-router-dom";

import CreateShipmentModalProvider from "@/components/shared/create-shipment-modal/context/CreateShipmentModalProvider";
import { AuthProvider } from "@/features/auth/context/AuthProvider";

import ServerErrorPage from "./pages/ServerErrorPage";

const agGridModules = [AllCommunityModule];

export default function AppProviders({ children }) {
  function handleReset() {
    window.location.reload();
  }

  return (
    <BrowserRouter>
      <ErrorBoundary FallbackComponent={ServerErrorPage} onReset={handleReset}>
        <AuthProvider>
          <CreateShipmentModalProvider>
            <AgGridProvider modules={agGridModules}>{children}</AgGridProvider>
          </CreateShipmentModalProvider>
        </AuthProvider>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
