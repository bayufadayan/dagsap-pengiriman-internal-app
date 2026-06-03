import { BrowserRouter } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import { QueryClientProvider } from "@tanstack/react-query";

import AppRoutes from "./routes/index.jsx";
import ServerErrorPage from "@/pages/error/ServerErrorPage.jsx";

import { AllCommunityModule } from "ag-grid-community";
import { AgGridProvider } from "ag-grid-react";

import { queryClient } from "@/lib/react-query/queryClient";

import "./App.css";

const modules = [AllCommunityModule];

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AgGridProvider modules={modules}>
        <ErrorBoundary FallbackComponent={ServerErrorPage} onReset={() => window.location.reload()}>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ErrorBoundary>
      </AgGridProvider>
    </QueryClientProvider>
  );
}

export default App;
