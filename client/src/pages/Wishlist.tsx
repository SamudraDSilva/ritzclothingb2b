import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/useToast';
import { useWishlist } from '@/contexts/WishlistContext';
import { requestQuoteForWishlistItems } from '@/api/wishlist';
import {
  Heart,
  ShoppingCart,
  Trash2,
  Star,
  Package
} from 'lucide-react';

export function Wishlist() {
  const { items, removeItem, refreshWishlist } = useWishlist();
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [requesting, setRequesting] = useState(false);
  const { toast } = useToast();

  // Safe access to items with fallback to empty array
  const safeItems = items || [];

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist]);

  const handleSelectItem = (itemId: string, checked: boolean) => {
    if (checked) {
      setSelectedItems(prev => [...prev, itemId]);
    } else {
      setSelectedItems(prev => prev.filter(id => id !== itemId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedItems(safeItems.map(item => item._id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleRemoveItem = async (productId: string) => {
    try {
      await removeItem(productId);
      // Remove from selected items if it was selected
      setSelectedItems(prev => prev.filter(id => id !== productId));
    } catch (error) {
      console.error('Error removing item from wishlist:', error);
    }
  };

  const handleRequestQuotes = async () => {
    if (selectedItems.length === 0) {
      toast({
        title: "No items selected",
        description: "Please select items to request quotes for",
        variant: "destructive"
      });
      return;
    }

    try {
      setRequesting(true);
      const productIds = selectedItems.map(itemId => {
        const item = safeItems.find(i => i._id === itemId);
        return item?.productId._id;
      }).filter(Boolean);

      await requestQuoteForWishlistItems(productIds);
      
      toast({
        title: "Success",
        description: `Quote requests sent for ${selectedItems.length} items`
      });
      
      setSelectedItems([]);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setRequesting(false);
    }
  };

  if (safeItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <Heart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Your Wishlist is Empty</h1>
          <p className="text-muted-foreground mb-6">
            Start adding products to your wishlist to keep track of items you're interested in.
          </p>
          <Button asChild>
            <a href="/products">Browse Products</a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">My Wishlist</h1>
          <p className="text-muted-foreground">
            {safeItems.length} {safeItems.length === 1 ? 'item' : 'items'} in your wishlist
          </p>
        </div>
        
        {safeItems.length > 0 && (
          <div className="flex gap-2">
            <Button
              onClick={handleRequestQuotes}
              disabled={selectedItems.length === 0 || requesting}
              className="flex items-center gap-2"
            >
              <ShoppingCart className="h-4 w-4" />
              {requesting ? 'Requesting...' : `Request Quotes (${selectedItems.length})`}
            </Button>
          </div>
        )}
      </div>

      {safeItems.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="select-all"
              checked={selectedItems.length === safeItems.length}
              onCheckedChange={handleSelectAll}
            />
            <label htmlFor="select-all" className="text-sm font-medium">
              Select all items
            </label>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {safeItems.map((item) => (
          <Card key={item._id} className="overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="flex items-center">
                  <Checkbox
                    checked={selectedItems.includes(item._id)}
                    onCheckedChange={(checked) => handleSelectItem(item._id, checked as boolean)}
                  />
                </div>
                
                <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={item.productId.image}
                    alt={item.productId.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg mb-1">
                        {item.productId.name}
                      </h3>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                        <span className="flex items-center gap-1">
                          <Package className="h-3 w-3" />
                          {item.productId.category}
                        </span>
                        <span>{item.productId.material}</span>
                      </div>

                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < Math.floor(4.5) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground">(4.5)</span>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="text-2xl font-bold text-primary">
                          ${item.productId.price}
                        </span>
                        <Badge variant="secondary">
                          Min order: {item.productId.minOrder}
                        </Badge>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveItem(item.productId._id)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="mt-4 text-xs text-muted-foreground">
                    Added on {new Date(item.addedAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}