import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cartApi } from '../lib/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  items: [],
  groups: [],
  summary: {
    itemCount: 0,
    subtotal: 0,
    shippingEstimate: 0,
    taxEstimate: 0,
    totalEstimate: 0,
    freeShippingThreshold: 2500,
    freeShippingRemaining: 2500,
  },
};

export function CartProvider({ children }) {
  const { user, initializing } = useAuth();
  const isCustomer = user?.role === 'customer';
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isCustomer) {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    }
    setLoading(true);
    try {
      const data = await cartApi.get();
      setCart(data);
      return data;
    } catch {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    } finally {
      setLoading(false);
    }
  }, [isCustomer]);

  useEffect(() => {
    if (initializing) return;
    refresh();
  }, [initializing, refresh]);

  const addItem = useCallback(async (productId, quantity = 1) => {
    const data = await cartApi.addItem(productId, quantity);
    setCart(data);
    return data;
  }, []);

  const updateItem = useCallback(async (productId, quantity) => {
    const data = await cartApi.updateItem(productId, quantity);
    setCart(data);
    return data;
  }, []);

  const removeItem = useCallback(async (productId) => {
    const data = await cartApi.removeItem(productId);
    setCart(data);
    return data;
  }, []);

  const clearCart = useCallback(async () => {
    const data = await cartApi.clear();
    setCart(data);
    return data;
  }, []);

  const value = useMemo(
    () => ({
      cart,
      loading,
      itemCount: cart?.summary?.itemCount || 0,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      refresh,
    }),
    [cart, loading, addItem, updateItem, removeItem, clearCart, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
