import { useEffect, useState } from "react";

/**
 * Returns a debounced value that updates after a specified delay.
 * @example
 * useDebounce('Hello', 300)
 * 'Hello'
 * @param {T} value - The value to be debounced.
 * @param {number} delay - The delay in milliseconds before updating the debounced value.
 * @returns {T} The debounced value after the delay.
 * @description
 *   - Uses React hooks, `useState` and `useEffect`, to manage state and side effects.
 *   - Cleans up the timeout handler when the component unmounts or the inputs change.
 */
const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Update debounced value after delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

export default useDebounce;
