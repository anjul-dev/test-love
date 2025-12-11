import { create } from "zustand";
import createSelectors from "./create-selectors";

type sidebarState = {
  sidebarOpen: boolean;
  setSidebarOpen: (sidebarOpen: boolean) => void;
};

const useSidebarStore = create<sidebarState>()((set) => ({
  sidebarOpen: true,
  setSidebarOpen: (sidebarOpen: boolean) => set({ sidebarOpen }),
}));

export const useSidebarStoreSelector = createSelectors(useSidebarStore);

export default useSidebarStore;
