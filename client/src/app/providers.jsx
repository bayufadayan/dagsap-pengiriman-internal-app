import { ErrorBoundary } from "react-error-boundary";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AgGridProvider } from "ag-grid-react";
import { AllCommunityModule } from "ag-grid-community";
const modules = [AllCommunityModule];

import ServerErrorPage from "./pages/ServerErrorPage";
import { queryClient } from "@/lib/react-query/queryClient";

export default function AppProviders({ children }) {
    return (
        <ErrorBoundary FallbackComponent={ServerErrorPage} onReset={() => window.location.reload()}>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter>
                    <AgGridProvider modules={modules}>
                        {children}
                    </AgGridProvider>
                </BrowserRouter>
            </QueryClientProvider>
        </ErrorBoundary>
    )
}
