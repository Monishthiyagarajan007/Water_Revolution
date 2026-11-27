import { create } from 'zustand'

export const useCartStore = create((set) => ({
  cart: {},
  add: (id) => set((state) => ({ cart: { ...state.cart, [id]: (state.cart[id] || 0) + 1 } })),
  remove: (id) => set((state) => {
    const next = { ...state.cart, [id]: Math.max(0, (state.cart[id] || 0) - 1) }
    if (next[id] === 0) delete next[id]
    return { cart: next }
  }),
  clear: () => set({ cart: {} }),
}))
