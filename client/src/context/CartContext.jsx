import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cartApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const CartContext = createContext(null);
const EMPTY = { items: [], subtotal: 0 };

export function CartProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [cart, setCart] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return setCart(EMPTY);
    try {
      setCart(await cartApi.get());
    } catch {
      /* ignore, UI shows empty cart */
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const guard = () => {
    if (user) return true;
    toast.info('Log in to use your cart');
    navigate('/login', { state: { from: location.pathname + location.search } });
    return false;
  };

  const run = async (fn, okMsg) => {
    setBusy(true);
    try {
      setCart(await fn());
      if (okMsg) toast.success(okMsg);
      return true;
    } catch (e) {
      toast.error(getErrorMessage(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const value = useMemo(
    () => ({
      cart,
      busy,
      count: cart.items.reduce((n, i) => n + i.quantity, 0),
      refresh,
      add: (productId, quantity = 1, variant = {}) => guard() && run(() => cartApi.add({ productId, quantity, variant }), 'Added to your cart'),
      setQty: (itemId, q) => run(() => cartApi.update(itemId, q)),
      remove: (itemId) => run(() => cartApi.remove(itemId), 'Removed from cart'),
      clear: () => run(() => cartApi.clear(), 'Cart cleared'),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cart, busy, refresh, user]
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
