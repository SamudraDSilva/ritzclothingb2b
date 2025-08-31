import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { getWishlist, addToWishlist, removeFromWishlist } from '@/api/wishlist';
import { toast } from '@/hooks/useToast';

interface WishlistItem {
  _id: string;
  productId: {
    _id: string;
    name: string;
    price: number;
    image: string;
    category: string;
    material: string;
    minOrder: number;
  };
  addedAt: string;
}

interface WishlistContextType {
  items: WishlistItem[];
  count: number;
  addItem: (productId: string) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const { isAuthenticated, user, loading: authLoading } = useAuth();

  console.log('WishlistProvider: Rendering with state - items:', items.length, 'count:', items.length);
  console.log('WishlistProvider: Auth state - isAuthenticated:', isAuthenticated, 'user:', user?._id, 'authLoading:', authLoading);

  const refreshWishlist = async () => {
    if (!isAuthenticated || !user) {
      console.log('WishlistContext: User not authenticated, clearing wishlist');
      setItems([]);
      return;
    }

    try {
      console.log('WishlistContext: Refreshing wishlist for user:', user._id);
      const response = await getWishlist();
      console.log('WishlistContext: Wishlist response:', response);
      
      if (response.success && response.data && response.data.items) {
        setItems(response.data.items);
        console.log('WishlistContext: Wishlist updated with', response.data.items.length, 'items');
      } else {
        console.log('WishlistContext: No items in response or invalid response structure');
        setItems([]);
      }
    } catch (error: any) {
      console.error('WishlistContext: Error refreshing wishlist:', error);
      console.error('WishlistContext: Error message:', error.message);
      setItems([]);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const addItem = async (productId: string) => {
    try {
      console.log('WishlistContext: Adding item to wishlist:', productId);
      await addToWishlist(productId);
      await refreshWishlist();
      toast({
        title: "Success",
        description: "Item added to wishlist"
      });
    } catch (error: any) {
      console.error('WishlistContext: Error adding to wishlist:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const removeItem = async (productId: string) => {
    try {
      console.log('WishlistContext: Removing item from wishlist:', productId);
      await removeFromWishlist(productId);
      await refreshWishlist();
      toast({
        title: "Success",
        description: "Item removed from wishlist"
      });
    } catch (error: any) {
      console.error('WishlistContext: Error removing from wishlist:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const isInWishlist = (productId: string): boolean => {
    return items.some(item => item.productId._id === productId);
  };

  useEffect(() => {
    console.log('WishlistContext: State change detected - items:', items.length, 'count:', items.length);
    if (!authLoading && isAuthenticated) {
      refreshWishlist();
    } else if (!isAuthenticated) {
      setItems([]);
    }
  }, [isAuthenticated, user, authLoading]);

  const contextValue = {
    items,
    count: items.length,
    addItem,
    removeItem,
    isInWishlist,
    refreshWishlist
  };

  console.log('WishlistContext: Providing context value - count:', contextValue.count, 'isAuthenticated:', isAuthenticated);

  return (
    <WishlistContext.Provider value={contextValue}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  console.log('useWishlist: Hook called - returning count:', context.count);
  return context;
}