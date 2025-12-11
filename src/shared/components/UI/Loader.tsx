import { isUserLoggedIn } from "@/shared/lib/auth";
import { cn } from "@/shared/lib/helperFunctions";
import { showErrorToast } from "@/shared/lib/showToast";
import { useLoadingStoreSelector } from "@/store/loader-store";
import { useSidebarStoreSelector } from "@/store/sidebar-store";
import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import { Loader } from "lucide-react";

/**
 * Displays a loader or error message based on application state.
 * @example
 * renderLoaderComponent()
 * Returns a loading spinner or an empty fragment.
 * @param {void} - This function does not take any parameters.
 * @returns {JSX.Element} A loader component or an empty fragment.
 * @description
 *   - Shows the loader when the application is either mutating or fetching data.
 *   - Adjusts loader position based on user authentication and sidebar state.
 *   - Displays error toast if offline and loading conditions are met.
 */
const LoaderSpinner = () => {
  const sidebarOpen = useSidebarStoreSelector.use.sidebarOpen();
  const showLoader = useLoadingStoreSelector.use.loading();
  const isMutating = useIsMutating();
  const isFetching = useIsFetching();

  const shouldShowLoader = isMutating || isFetching || showLoader;

  if (!shouldShowLoader) return null;
  if (!navigator.onLine) {
    showErrorToast(
      new Error(
        "We're experiencing technical difficulties or network failure. Please try again later",
      ),
    );
    return null;
  }

  return (
    <div
      className={cn(
        "pointer-events-none flex items-center justify-center z-50 top-0 h-full fixed",
        isUserLoggedIn() && sidebarOpen
          ? "right-0 w-[calc(100%-240px)]" // adjust for sidebar & header
          : "left-0 w-full", // full-page center
      )}
    >
      <Loader className="size-10 animate-spin text-[#dc5c66]" />
    </div>
  );
};

export default LoaderSpinner;
