import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { wishlistApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (!user) return setProducts([]);
    wishlistApi
      .get()
      .then((d) => setProducts(d.products || []))
      .catch(() => {});
  }, [user]);

  const toggle = useCallback(
    async (productId) => {
      if (!user) {
        toast.info('Log in to save favourites');
        navigate('/login', { state: { from: location.pathname + location.search } });
        return;
      }
      try {
        const d = await wishlistApi.toggle(productId);
        const had = products.some((p) => p._id === productId);
        setProducts(d.products || []);
        toast.success(had ? 'Removed from wishlist' : 'Saved to wishlist');
      } catch (e) {
        toast.error(getErrorMessage(e));
      }
    },
    [user, products, toast, navigate, location]
  );

  const value = useMemo(
    () => ({ products, ids: new Set(products.map((p) => p._id)), toggle, count: products.length }),
    [products, toggle]
  );
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => useContext(WishlistContext);
