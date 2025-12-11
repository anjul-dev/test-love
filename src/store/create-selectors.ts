import { StoreApi, UseBoundStore } from "zustand";

type WithSelectors<S> = S extends { getState: () => infer T }
  ? S & { use: { [K in keyof T]: () => T[K] } }
  : never;

/**
 * Enhances store with selector capabilities, attaching `.use` for accessing store properties.
 * @example
 * createSelectors(store)
 * // returns the enhanced store with `.use` attached
 * @param {UseBoundStore<StoreApi<object>>} _store - The store object to be enhanced with selectors.
 * @returns {WithSelectors<typeof _store>} The enhanced store with `.use` for property selectors.
 * @description
 *   - Associates `store.use` with functions to select state properties.
 *   - Uses type assertion to extend store functionality.
 *   - Iterates over state keys to bind selector functions dynamically.
 */
const createSelectors = <S extends UseBoundStore<StoreApi<object>>>(
  _store: S,
) => {
  const store = _store as WithSelectors<typeof _store>;
  store.use = {};
  for (const k of Object.keys(store.getState())) {
    (store.use as unknown as any)[k] = () =>
      store((s) => s[k as keyof typeof s]);
  }

  return store;
};

export default createSelectors;
