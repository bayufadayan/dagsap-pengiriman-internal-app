import { create } from "zustand";

const useDriverScanStore = create((set, get) => ({
  assignmentId: "",
  selectedItemCodes: [],
  lastScanResult: null,

  setAssignmentId: (assignmentId) => {
    const currentAssignmentId = get().assignmentId;

    if (currentAssignmentId === assignmentId) return;

    set({
      assignmentId,
      selectedItemCodes: [],
      lastScanResult: null,
    });
  },

  setSelectedItemCodes: (itemCodes) => {
    set({
      selectedItemCodes: [...new Set(itemCodes.filter(Boolean))],
    });
  },

  addItemCode: (itemCode) => {
    if (!itemCode) return;

    set((state) => ({
      selectedItemCodes: [...new Set([...state.selectedItemCodes, itemCode])],
    }));
  },

  removeItemCode: (itemCode) => {
    set((state) => ({
      selectedItemCodes: state.selectedItemCodes.filter((code) => code !== itemCode),
    }));
  },

  toggleItemCode: (itemCode) => {
    if (!itemCode) return;

    const currentCodes = get().selectedItemCodes;

    if (currentCodes.includes(itemCode)) {
      get().removeItemCode(itemCode);
      return;
    }

    get().addItemCode(itemCode);
  },

  clearSelectedItemCodes: () => {
    set({ selectedItemCodes: [] });
  },

  setLastScanResult: (lastScanResult) => {
    set({ lastScanResult });
  },

  resetScanState: () => {
    set({
      assignmentId: "",
      selectedItemCodes: [],
      lastScanResult: null,
    });
  },
}));

export default useDriverScanStore;
