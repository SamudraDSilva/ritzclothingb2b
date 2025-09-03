import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/useToast";
import { useCart } from "@/contexts/CartContext";
import { createOrder } from "@/api/orders";
// Add this import for fetching product details
import api from "@/api/api";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Package,
  CreditCard,
  Truck,
  Tag,
  ArrowRight,
} from "lucide-react";

export function Cart() {
  const {
    items,
    summary,
    updateItem,
    removeItem,
    clearAllItems,
    refreshCart,
    refreshSummary,
  } = useCart();
  const [discountCode, setDiscountCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("credit-card");
  const [shippingMethod, setShippingMethod] = useState("standard");
  const [processing, setProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [enrichedItems, setEnrichedItems] = useState([]);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Define shipping costs
  const shippingCosts = {
    standard: 150,
    express: 250,
    overnight: 450,
    free: 0,
  };

  // Safe access to items and summary with fallbacks
  const safeItems = enrichedItems.length > 0 ? enrichedItems : items || [];

  // Calculate summary from items if API summary is not available or incorrect
  const calculatedSummary = {
    itemCount: safeItems.reduce(
      (total, item) => total + (item.quantity || 0),
      0
    ),
    subtotal: safeItems.reduce(
      (total, item) =>
        total + (item.subtotal || (item.quantity || 0) * (item.unitPrice || 0)),
      0
    ),
    discount: 0, // You can calculate discounts here if needed
    shipping: 0,
    total: 0, // Will be calculated below
  };

  // Use API summary if available and has items, otherwise use calculated
  const safeSummary =
    summary && summary.itemCount > 0 ? summary : calculatedSummary;

  // Function to fetch product details for items that need enrichment
  const enrichCartItems = async (cartItems) => {
    try {
      const enriched = await Promise.all(
        cartItems.map(async (item) => {
          // Check if productId is just a string (not populated)
          if (typeof item.productId === "string" || !item.productId.name) {
            console.log(
              "Fetching product details for item:",
              item._id,
              "productId:",
              item.productId
            );
            try {
              const productId =
                typeof item.productId === "string"
                  ? item.productId
                  : item.productId._id;
              const response = await api.get(`/api/products/${productId}`);
              if (response.data.success && response.data.data.product) {
                const productDetails = response.data.data.product;
                console.log("Fetched product details:", productDetails);
                return {
                  ...item,
                  productId: {
                    _id: productDetails._id,
                    name: productDetails.name,
                    price: productDetails.price,
                    image: productDetails.image,
                    category: productDetails.category,
                    material: productDetails.material,
                    minOrder: productDetails.minOrder,
                  },
                };
              }
            } catch (error) {
              console.error(
                "Failed to fetch product details for item:",
                item._id,
                error
              );
            }
          }
          return item; // Return original item if already populated or fetch failed
        })
      );

      console.log("Enriched cart items:", enriched);
      setEnrichedItems(enriched);
      return enriched;
    } catch (error) {
      console.error("Error enriching cart items:", error);
      return cartItems;
    }
  };

  useEffect(() => {
    const loadCart = async () => {
      try {
        console.log("Cart.tsx: Loading cart and summary");
        setIsLoading(true);
        await Promise.all([refreshCart(), refreshSummary()]);
        console.log("Cart.tsx: Cart and summary loaded, summary:", summary);
      } catch (error) {
        console.error("Cart.tsx: Error loading cart:", error);
        toast({
          title: "Error",
          description: "Failed to load cart data",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    loadCart();
  }, []); // Keep empty dependency array for initial load

  // Enrich cart items when items change
  useEffect(() => {
    const enrichItems = async () => {
      if (items && items.length > 0) {
        console.log("Cart.tsx: Enriching cart items");
        await enrichCartItems(items);
      }
    };
    enrichItems();
  }, [items]); // Run when items change

  // Add this effect to log when summary changes
  useEffect(() => {
    console.log("Cart.tsx: Summary updated:", summary);
    console.log("Cart.tsx: Items:", safeItems);
    console.log("Cart.tsx: Calculated summary:", calculatedSummary);
    console.log("Cart.tsx: Using summary:", safeSummary);

    // Debug individual items to see what's in productId
    safeItems.forEach((item, index) => {
      console.log(`Cart Item ${index}:`, {
        _id: item._id,
        productId: item.productId,
        productIdType: typeof item.productId,
        productIdKeys: item.productId ? Object.keys(item.productId) : "null",
        category: item.productId?.category,
        material: item.productId?.material,
        name: item.productId?.name,
      });
    });
  }, [summary, safeItems]);

  const handleQuantityChange = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      await updateItem(itemId, { quantity: newQuantity });
      // The context will automatically refresh summary after updateItem
    } catch (error) {
      console.error("Error updating quantity:", error);
      toast({
        title: "Error",
        description: "Failed to update item quantity",
        variant: "destructive",
      });
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      await removeItem(itemId);
      // The context will automatically refresh summary after removeItem
    } catch (error) {
      console.error("Error removing item from cart:", error);
      toast({
        title: "Error",
        description: "Failed to remove item from cart",
        variant: "destructive",
      });
    }
  };

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) {
      toast({
        title: "Invalid Code",
        description: "Please enter a discount code",
        variant: "destructive",
      });
      return;
    }

    const discountValue =
      discountCode.toLowerCase() === "save10" ? safeSummary.subtotal * 0.1 : 0;

    if (discountValue > 0) {
      toast({
        title: "Success",
        description: `Discount code applied! Rs.${discountValue.toFixed(
          2
        )} off`,
      });
      // Note: Update discount via API in a real app
      await refreshSummary();
    } else {
      toast({
        title: "Invalid Code",
        description: "The discount code is not valid",
        variant: "destructive",
      });
    }
  };

  const handleCheckout = async () => {
    if (safeItems.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Add items to cart before checkout",
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    try {
      console.log("Starting checkout process with items:", safeItems);

      // Create orders for each item in the cart
      const orderPromises = safeItems.map(async (item) => {
        const orderData = {
          productId: item.productId._id,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          customization: item.customization || {},
        };

        console.log("Creating order for item:", orderData);
        return await createOrder(orderData);
      });

      // Wait for all orders to be created
      const orders = await Promise.all(orderPromises);
      console.log("All orders created successfully:", orders);

      // Clear the cart after successful order creation
      await clearAllItems();

      toast({
        title: "Success",
        description: `${orders.length} order(s) placed successfully! Redirecting to orders...`,
      });

      // Redirect to orders page
      setTimeout(() => {
        navigate("/orders");
      }, 1500);
    } catch (error) {
      console.error("Checkout failed:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to process checkout",
        variant: "destructive",
      });
    } finally {
      setProcessing(false);
    }
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h1 className="text-2xl font-bold mb-2">Loading Cart...</h1>
        </div>
      </div>
    );
  }

  if (safeItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Your Cart is Empty</h1>
          <p className="text-muted-foreground mb-6">
            Start adding products to your cart to place an order.
          </p>
          <Button onClick={() => navigate("/products")}>Browse Products</Button>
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
            {safeItems.length} {safeItems.length === 1 ? "item" : "items"} in
            your cart
          </p>
        </div>
        <Button
          variant="outline"
          onClick={clearAllItems}
          className="text-red-500 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Clear Cart
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          {safeItems.map((item) => (
            <Card key={item._id} className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={
                        item.productId?.image ||
                        "https://via.placeholder.com/96"
                      }
                      alt={item.productId?.name || "Product"}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = "https://via.placeholder.com/96";
                      }}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg mb-1">
                          {item.productId?.name || "Unknown Product"}
                        </h3>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                          <span className="flex items-center gap-1">
                            <Package className="h-3 w-3" />
                            {item.productId?.category || "N/A"}
                          </span>
                          <span>{item.productId?.material || "N/A"}</span>
                        </div>
                        {(item.customization?.color ||
                          item.customization?.size) && (
                          <div className="flex gap-2 mb-2">
                            {item.customization?.color && (
                              <Badge variant="secondary">
                                Color: {item.customization.color}
                              </Badge>
                            )}
                            {item.customization?.size && (
                              <Badge variant="secondary">
                                Size: {item.customization.size}
                              </Badge>
                            )}
                          </div>
                        )}
                        <div className="flex items-center gap-4">
                          <span className="text-xl font-bold text-primary">
                            Rs.
                            {item.unitPrice
                              ? item.unitPrice.toFixed(2)
                              : "0.00"}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            each
                          </span>
                          {/* Debug info - remove this in production */}
                          <span className="text-xs text-gray-400">
                            (Qty: {item.quantity}, Subtotal: {item.subtotal})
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
                      <div className="flex items-center gap-2">
                        <Label className="text-sm font-medium">Quantity:</Label>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleQuantityChange(item._id, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity || 1}
                            onChange={(e) =>
                              handleQuantityChange(
                                item._id,
                                parseInt(e.target.value) || 1
                              )
                            }
                            className="w-16 text-center"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleQuantityChange(item._id, item.quantity + 1)
                            }
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">
                          Rs.{item.subtotal ? item.subtotal.toFixed(2) : "0.00"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.quantity} × Rs.
                          {item.unitPrice ? item.unitPrice.toFixed(2) : "0.00"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="space-y-6">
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
                  <SelectItem value="standard">
                    Standard (5-7 days) - Rs.150
                  </SelectItem>
                  <SelectItem value="express">
                    Express (2-3 days) - Rs.250
                  </SelectItem>
                  <SelectItem value="overnight">Overnight - Rs.450</SelectItem>
                  <SelectItem value="free">
                    Free Shipping (10-14 days) - Rs.0
                  </SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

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

          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span>Subtotal ({safeSummary.itemCount} items)</span>
                <span>Rs.{safeSummary.subtotal.toFixed(2)}</span>
              </div>
              {safeSummary.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-Rs.{safeSummary.discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>
                  {shippingCosts[shippingMethod] === 0
                    ? "Free"
                    : `Rs.${shippingCosts[shippingMethod].toFixed(2)}`}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>
                  Rs.
                  {(
                    safeSummary.subtotal -
                    safeSummary.discount +
                    shippingCosts[shippingMethod]
                  ).toFixed(2)}
                </span>
              </div>
              <Button
                className="w-full mt-4"
                onClick={handleCheckout}
                disabled={processing || safeItems.length === 0}
              >
                {processing ? (
                  "Processing..."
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
