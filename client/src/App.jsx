import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AgGridProvider } from "ag-grid-react";
import { AllCommunityModule } from "ag-grid-community";
import { ErrorBoundary } from "react-error-boundary";

import AppRoutes from "./routes/index.jsx";
import ServerErrorPage from "@/pages/error/ServerErrorPage.jsx";
import { queryClient } from "@/lib/react-query/queryClient";

import "./App.css";

const modules = [AllCommunityModule];

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AgGridProvider modules={modules}>
          <ErrorBoundary
            FallbackComponent={ServerErrorPage}
            onReset={() => window.location.reload()}
          >
            <AppRoutes />
          </ErrorBoundary>
        </AgGridProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
