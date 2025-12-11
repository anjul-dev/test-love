import { create } from "zustand";
import createSelectors from "./create-selectors";
import { logger } from "./logger";

type LoadingState = {
  loading: boolean;
  setLoading: (isLoading: boolean) => void;
};

const useLoadingStore = create<LoadingState>()(
  logger<LoadingState>(
    (set) => ({
      loading: false,
      setLoading: (loading: boolean) => set({ loading }),
    }),
    "loadingStore",
  ),
);

export const useLoadingStoreSelector = createSelectors(useLoadingStore);

export default useLoadingStore;
