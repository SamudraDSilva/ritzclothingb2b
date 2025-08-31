import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/useToast';
import { useCart } from '@/contexts/CartContext';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Package,
  CreditCard,
  Truck,
  Tag,
  ArrowRight
} from 'lucide-react';

export function Cart() {
  const { items, summary, updateItem, removeItem, clearAllItems, refreshCart, refreshSummary } = useCart();
  const [discountCode, setDiscountCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit-card');
  const [shippingMethod, setShippingMethod] = useState('standard');
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Safe access to items with fallback to empty array
  const safeItems = items || [];

  useEffect(() => {
    refreshCart();
    refreshSummary();
  }, [refreshCart, refreshSummary]);

  const handleQuantityChange = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    try {
      await updateItem(itemId, { quantity: newQuantity });
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      await removeItem(itemId);
    } catch (error) {
      console.error('Error removing item from cart:', error);
    }
  };

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) {
      toast({
        title: "Invalid Code",
        description: "Please enter a discount code",
        variant: "destructive"
      });
      return;
    }

    // Simple discount logic - can be enhanced
    const discountValue = discountCode.toLowerCase() === 'save10' ? 10 : 0;
    
    if (discountValue > 0) {
      toast({
        title: "Success",
        description: `Discount code applied! ${discountValue}% off`
      });
      // In a real app, you would update each item or apply a cart-level discount
    } else {
      toast({
        title: "Invalid Code",
        description: "The discount code is not valid",
        variant: "destructive"
      });
    }
  };

  const handleCheckout = async () => {
    if (safeItems.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Add items to cart before checkout",
        variant: "destructive"
      });
      return;
    }

    setProcessing(true);
    try {
      // Simulate checkout process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Success",
        description: "Order placed successfully! Redirecting to orders..."
      });
      
      await clearAllItems();
      navigate('/orders');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process checkout",
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  if (safeItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Your Cart is Empty</h1>
          <p className="text-muted-foreground mb-6">
            Start adding products to your cart to place an order.
          </p>
          <Button onClick={() => navigate('/products')}>
            Browse Products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Shopping Cart</h1>
          <p className="text-muted-foreground">
            {safeItems.length} {safeItems.length === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>

        {safeItems.length > 0 && (
          <Button
            variant="outline"
            onClick={clearAllItems}
            className="text-red-500 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear Cart
          </Button>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {safeItems.map((item) => (
            <Card key={item._id} className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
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

                        {/* Customization */}
                        {(item.customization.color || item.customization.size) && (
                          <div className="flex gap-2 mb-2">
                            {item.customization.color && (
                              <Badge variant="secondary">
                                Color: {item.customization.color}
                              </Badge>
                            )}
                            {item.customization.size && (
                              <Badge variant="secondary">
                                Size: {item.customization.size}
                              </Badge>
                            )}
                          </div>
                        )}

                        <div className="flex items-center gap-4">
                          <span className="text-xl font-bold text-primary">
                            ${item.unitPrice}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            each
                          </span>
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveItem(item._id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2">
                        <Label className="text-sm font-medium">Quantity:</Label>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleQuantityChange(item._id, parseInt(e.target.value) || 1)}
                            className="w-16 text-center"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>

                      {/* Subtotal */}
                      <div className="text-right">
                        <p className="text-lg font-bold">
                          ${item.subtotal.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.quantity} × ${item.unitPrice}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          {/* Discount Code */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5" />
                Discount Code
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter discount code"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                />
                <Button onClick={handleApplyDiscount} variant="outline">
                  Apply
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Try "SAVE10" for 10% off
              </p>
            </CardContent>
          </Card>

          {/* Shipping Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Shipping Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={shippingMethod} onValueChange={setShippingMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard (5-7 days) - $15</SelectItem>
                  <SelectItem value="express">Express (2-3 days) - $25</SelectItem>
                  <SelectItem value="overnight">Overnight - $45</SelectItem>
                  <SelectItem value="free">Free Shipping (10-14 days) - $0</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit-card">Credit Card</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                  <SelectItem value="net-30">Net 30 Terms</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span>Subtotal ({summary?.itemCount || 0} items)</span>
                <span>${summary?.subtotal?.toFixed(2) || '0.00'}</span>
              </div>
              
              {summary?.discount && summary.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-${summary.discount.toFixed(2)}</span>
                </div>
              )}
              
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {summary?.shipping === 0 ? 'Free' : `$${summary?.shipping?.toFixed(2) || '0.00'}`}
                </span>
              </div>
              
              <Separator />
              
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${summary?.total?.toFixed(2) || '0.00'}</span>
              </div>

              <Button 
                className="w-full mt-4" 
                onClick={handleCheckout}
                disabled={processing || safeItems.length === 0}
              >
                {processing ? (
                  'Processing...'
                ) : (
                  <>
                    Proceed to Checkout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}