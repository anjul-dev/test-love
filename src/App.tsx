import { Toaster } from "@/shared/components/UI/Toaster";
import { TooltipProvider } from "@/shared/components/UI/Tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AppRouter from "@/routes/RouteProvider";
import { BrowserRouter } from "react-router-dom";
import LoaderSpinner from "@/shared/components/UI/Loader";
import { useNetworkDisconnection } from "./shared/hooks/useNetworkDisconnection";
import { ErrorBoundary } from "./shared/components/ErrorBoundary";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

/**
 * Main application component that sets up the context providers.
 * @example
 * App()
 * <QueryClientProvider>...</QueryClientProvider>
 * @returns {JSX.Element} The JSX element wrapped with necessary providers.
 * @description
 *   - Sets up essential providers such as QueryClientProvider and TooltipProvider.
 *   - Incorporates network disconnection handling through a custom hook.
 *   - Ensures all components like AppRouter are rendered within the necessary context.
 */
const App = () => {
  useNetworkDisconnection();

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <LoaderSpinner />
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
