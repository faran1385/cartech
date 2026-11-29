import { create } from "zustand";
import { persist } from "zustand/middleware";

type CartState = {
  /** Ids of the courses in the basket. Anyone can add; buying needs login. */
  courseIds: string[];
  /** The discount code last applied. The server decides whether it is valid. */
  couponCode: string | null;
  setCoupon: (code: string | null) => void;
  add: (courseId: string) => void;
  remove: (courseId: string) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      courseIds: [],
      couponCode: null,
      setCoupon: (couponCode) => set({ couponCode }),
      add: (courseId) =>
        set((state) =>
          state.courseIds.includes(courseId)
            ? state
            : { courseIds: [...state.courseIds, courseId] },
        ),
      remove: (courseId) =>
        set((state) => ({
          courseIds: state.courseIds.filter((id) => id !== courseId),
        })),
      clear: () => set({ courseIds: [], couponCode: null }),
    }),
    {
      name: "cartech-cart",
      partialize: (state) => ({
        courseIds: state.courseIds,
        couponCode: state.couponCode,
      }),
      // Server HTML and the first client render must match (empty basket),
      // so the saved basket is loaded after hydration by <StoreHydrator />.
      skipHydration: true,
    },
  ),
);
