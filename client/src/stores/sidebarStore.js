import { create } from "zustand";
import { persist } from "zustand/middleware";

const useSidebarStore = create(
    persist(
        (set) => ({
            isCollapsed: false,
            toggleSidebar: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
            setCollapsed: (value) => set({ isCollapsed: value }),
        }),
        {
            name: "spid-sidebar-storage",
        }
    )
);

export default useSidebarStore;