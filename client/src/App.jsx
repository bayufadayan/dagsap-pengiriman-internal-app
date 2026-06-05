import { ErrorBoundary } from "react-error-boundary";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AgGridProvider } from "ag-grid-react";
import { AllCommunityModule } from "ag-grid-community";
const modules = [AllCommunityModule];

import AppRoutes from "./routes/index.jsx";
import ServerErrorPage from "@/pages/error/ServerErrorPage.jsx";
import { queryClient } from "@/lib/react-query/queryClient";
import "./App.css";

function App() {
  return (
    <ErrorBoundary FallbackComponent={ServerErrorPage} onReset={() => window.location.reload()}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AgGridProvider modules={modules}>
            <AppRoutes />
          </AgGridProvider>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
