import { useEffect } from "react";
import { toast } from "./useToast";
import { ToastProps } from "@radix-ui/react-toast";

/**
 * Monitors the network status and displays a toast notification accordingly.
 * @example
 * updateNetworkStatus()
 * // Depending on network status, shows a toast notification with either online or offline message
 * @param {void} None - This function does not take any arguments.
 * @returns {void} Does not return anything.
 * @description
 *   - Listens for changes in the network status using the 'online' and 'offline' events.
 *   - Displays a toast notification with a message and style based on the current network status.
 *   - Cleans up the event listeners on component unmount.
 */
export const useNetworkDisconnection = () => {
  const updateNetworkStatus = () => {
    const toastTitleAndVariant = {
      title: navigator.onLine
        ? "You are back online"
        : "We're experiencing technical difficulties or network failure. Please try again later.",
      variant: navigator.onLine ? "default" : "destructive",
    } as ToastProps;
    toast(toastTitleAndVariant);
  };

  useEffect(() => {
    window.addEventListener("online", updateNetworkStatus);
    window.addEventListener("offline", updateNetworkStatus);

    return () => {
      window.removeEventListener("online", updateNetworkStatus);
      window.removeEventListener("offline", updateNetworkStatus);
    };
  }, []);
};
