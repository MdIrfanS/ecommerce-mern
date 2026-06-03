import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as wishlistService from '../services/wishlistService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [wishlist, setWishlist] = useState({ products: [] });

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist({ products: [] });
      return;
    }
    try {
      const { data } = await wishlistService.getWishlist();
      setWishlist(data.data);
    } catch {
      setWishlist({ products: [] });
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      toast.error('Please login to use wishlist');
      return;
    }
    const isInWishlist = wishlist.products?.some((p) => p._id === productId);
    if (isInWishlist) {
      const { data } = await wishlistService.removeFromWishlist(productId);
      setWishlist(data.data);
      toast.success('Removed from wishlist');
    } else {
      const { data } = await wishlistService.addToWishlist({ productId });
      setWishlist(data.data);
      toast.success('Added to wishlist');
    }
  };

  const isInWishlist = (productId) =>
    wishlist.products?.some((p) => p._id === productId) || false;

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.products?.length || 0,
        toggleWishlist,
        isInWishlist,
        refreshWishlist: fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
