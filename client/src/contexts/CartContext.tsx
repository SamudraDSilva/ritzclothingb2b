import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { getCart, addToCart, updateCartItem, removeFromCart, clearCart, getCartSummary } from '@/api/cart';
import { toast } from '@/hooks/useToast';

interface CartItem {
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
  quantity: number;
  unitPrice: number;
  customization: {
    color?: string;
    size?: string;
    logo?: boolean;
    position?: string;
    logoUrl?: string;
    specialInstructions?: string;
  };
  discount: {
    type: 'percentage' | 'fixed';
    value: number;
    code?: string;
  };
  subtotal: number;
  addedAt: string;
}

interface CartSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

interface CartContextType {
  items: CartItem[];
  count: number;
  summary: CartSummary | null;
  addItem: (productId: string, quantity?: number, customization?: any, unitPrice?: number) => Promise<void>;
  updateItem: (itemId: string, updates: { quantity?: number; customization?: any; discount?: any }) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearAllItems: () => Promise<void>;
  refreshCart: () => Promise<void>;
  refreshSummary: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [summary, setSummary] = useState<CartSummary | null>(null);
  const { isAuthenticated, user, loading: authLoading } = useAuth();

  console.log('CartProvider: Rendering with state - items:', items.length, 'count:', items.length);
  console.log('CartProvider: Auth state - isAuthenticated:', isAuthenticated, 'user:', user?._id, 'authLoading:', authLoading);

  const refreshCart = async () => {
    if (!isAuthenticated || !user) {
      console.log('CartContext: User not authenticated, clearing cart');
      setItems([]);
      return;
    }

    try {
      console.log('CartContext: Refreshing cart for user:', user._id);
      const response = await getCart();
      console.log('CartContext: Cart response:', response);
      console.log('CartContext: Cart response structure:', JSON.stringify(response, null, 2));

      if (response.success && response.data && response.data.items) {
        console.log('CartContext: Setting items from response.data.items:', response.data.items);
        setItems(response.data.items);
        console.log('CartContext: Cart updated with', response.data.items.length, 'items');
      } else if (response.data && Array.isArray(response.data)) {
        console.log('CartContext: Setting items from response.data (array):', response.data);
        setItems(response.data);
        console.log('CartContext: Cart updated with', response.data.length, 'items');
      } else if (response.items && Array.isArray(response.items)) {
        console.log('CartContext: Setting items from response.items:', response.items);
        setItems(response.items);
        console.log('CartContext: Cart updated with', response.items.length, 'items');
      } else {
        console.log('CartContext: No items found in response, response structure:', Object.keys(response));
        console.log('CartContext: Full response object:', response);
        setItems([]);
      }
    } catch (error: any) {
      console.error('CartContext: Error refreshing cart:', error);
      console.error('CartContext: Error message:', error.message);
      setItems([]);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const refreshSummary = async () => {
    if (!isAuthenticated || !user) {
      setSummary(null);
      return;
    }

    try {
      console.log('CartContext: Refreshing cart summary for user:', user._id);
      const response = await getCartSummary();
      console.log('CartContext: Cart summary response:', response);

      if (response.success && response.data && response.data.summary) {
        setSummary(response.data.summary);
        console.log('CartContext: Cart summary updated:', response.data.summary);
      } else {
        console.log('CartContext: No summary in response or invalid response structure');
        setSummary(null);
      }
    } catch (error: any) {
      console.error('CartContext: Error refreshing cart summary:', error);
      setSummary(null);
    }
  };

  const addItem = async (productId: string, quantity = 1, customization = {}, unitPrice?: number) => {
    try {
      console.log('CartContext: Adding item to cart:', productId, 'quantity:', quantity);
      console.log('CartContext: Customization object:', customization);
      console.log('CartContext: Unit price:', unitPrice);

      const addResponse = await addToCart({ productId, quantity, customization, unitPrice });
      console.log('CartContext: Add to cart response:', addResponse);
      console.log('CartContext: Add to cart response structure:', JSON.stringify(addResponse, null, 2));

      await refreshCart();
      await refreshSummary();
      
      console.log('CartContext: After refresh - items count:', items.length);
      
      toast({
        title: "Success",
        description: "Item added to cart"
      });
    } catch (error: any) {
      console.error('CartContext: Error adding to cart:', error);
      console.error('CartContext: Error stack:', error.stack);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const updateItem = async (itemId: string, updates: { quantity?: number; customization?: any; discount?: any }) => {
    try {
      console.log('CartContext: Updating cart item:', itemId, updates);
      await updateCartItem(itemId, updates);
      await refreshCart();
      await refreshSummary();
      toast({
        title: "Success",
        description: "Cart item updated"
      });
    } catch (error: any) {
      console.error('CartContext: Error updating cart item:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      console.log('CartContext: Removing item from cart:', itemId);
      await removeFromCart(itemId);
      await refreshCart();
      await refreshSummary();
      toast({
        title: "Success",
        description: "Item removed from cart"
      });
    } catch (error: any) {
      console.error('CartContext: Error removing from cart:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const clearAllItems = async () => {
    try {
      console.log('CartContext: Clearing entire cart');
      await clearCart();
      await refreshCart();
      await refreshSummary();
      toast({
        title: "Success",
        description: "Cart cleared"
      });
    } catch (error: any) {
      console.error('CartContext: Error clearing cart:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    console.log('CartContext: State change detected - items:', items.length, 'count:', items.length);
    if (!authLoading && isAuthenticated) {
      refreshCart();
      refreshSummary();
    } else if (!isAuthenticated) {
      setItems([]);
      setSummary(null);
    }
  }, [isAuthenticated, user, authLoading]);

  const contextValue = {
    items,
    count: items.length,
    summary,
    addItem,
    updateItem,
    removeItem,
    clearAllItems,
    refreshCart,
    refreshSummary
  };

  console.log('CartContext: Providing context value - count:', contextValue.count, 'isAuthenticated:', isAuthenticated);

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  console.log('useCart: Hook called - returning count:', context.count);
  return context;
}