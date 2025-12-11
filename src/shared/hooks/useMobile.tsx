import * as React from "react";

const MOBILE_BREAKPOINT = 768;

/**
 * Hook to determine if the current window size matches a mobile breakpoint.
 * @example
 * useIsMobile()
 * true
 * @returns {boolean} Returns `true` if the current window width is less than the specified mobile breakpoint, otherwise `false`.
 * @description
 *   - Sets up an event listener on window resize to update the mobile status.
 *   - Utilizes the browser's `window.matchMedia()` to reactively assess screen width.
 *   - Cleans up event listener on component unmount to prevent memory leaks.
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(
    undefined,
  );

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return Boolean(isMobile);
}
