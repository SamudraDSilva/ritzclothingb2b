import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ShoppingCart,
  Star,
  MessageSquare,
  Package,
  Truck,
  Shield,
  ArrowLeft,
  Plus,
  Minus,
  AlertCircle,
  Edit,
} from "lucide-react";
import { getProductById } from "@/api/products";
import { requestQuote } from "@/api/quotes";
import { getUserOrders } from "@/api/orders";
import { OrderForm } from "@/components/OrderForm";
import { ReviewForm } from "@/components/ReviewForm";
import { ReviewList } from "@/components/ReviewList";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/useToast";

export function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addItem } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [quantityError, setQuantityError] = useState("");
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [userOrders, setUserOrders] = useState<any[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [reviewRefreshTrigger, setReviewRefreshTrigger] = useState(0);

  useEffect(() => {
    console.log("ProductDetail: Component mounted with id:", id);
    console.log("ProductDetail: Initial product state:", product);
  }, []);

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) return;

      try {
        console.log("Loading product with ID:", id);
        const data = await getProductById(id);
        console.log("Product data received:", data);

        if (data.success && data.data && data.data.product) {
          setProduct(data.data.product);

          // Set default selections
          if (data.data.product.colors && data.data.product.colors.length > 0) {
            setSelectedColor(data.data.product.colors[0]);
          }
          if (data.data.product.sizes && data.data.product.sizes.length > 0) {
            setSelectedSize(data.data.product.sizes[0]);
          }
          // Set minimum quantity based on product's minOrder
          const minOrder = data.data.product.minOrder || 1;
          setQuantity(minOrder);
        }
      } catch (error: any) {
        console.error("Error loading product:", error);
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id, toast]);

  useEffect(() => {
    const loadUserOrders = async () => {
      console.log("=== LOAD USER ORDERS START ===");
      if (!user || !product) {
        console.log(
          "ProductDetail: loadUserOrders - Missing user or product:",
          { user: !!user, product: !!product }
        );
        return;
      }

      try {
        console.log(
          "ProductDetail: Loading user orders for review eligibility"
        );
        console.log("ProductDetail: Current product ID:", product._id);
        console.log("ProductDetail: Current user ID:", user._id);

        console.log("ProductDetail: About to call getUserOrders()");
        const response = await getUserOrders();
        console.log(
          "ProductDetail: getUserOrders response received:",
          response
        );
        console.log("ProductDetail: Response success:", response?.success);
        console.log("ProductDetail: Response data:", response?.data);

        if (response.success) {
          const allOrders = response.data.orders || [];
          console.log("ProductDetail: All user orders from API:", allOrders);
          console.log(
            "ProductDetail: Number of total orders:",
            allOrders.length
          );

          if (allOrders.length === 0) {
            console.log(
              "ProductDetail: NO ORDERS FOUND - User has no orders at all"
            );
            setUserOrders([]);
            return;
          }

          // Log each order to see its structure and status
          allOrders.forEach((order, index) => {
            console.log(`ProductDetail: Order ${index} details:`, {
              orderId: order._id,
              orderNumber: order.orderNumber,
              status: order.status,
              userId: order.userId,
              items: order.items,
              itemsCount: order.items?.length || 0,
              createdAt: order.createdAt,
            });

            // Log each item in the order
            if (order.items && order.items.length > 0) {
              order.items.forEach((item, itemIndex) => {
                console.log(
                  `ProductDetail: Order ${index} Item ${itemIndex} details:`,
                  {
                    productId: item.productId,
                    productIdType: typeof item.productId,
                    productIdString: String(item.productId),
                    currentProductId: product._id,
                    currentProductIdType: typeof product._id,
                    currentProductIdString: String(product._id),
                    exactMatch: item.productId === product._id,
                    stringMatch: String(item.productId) === String(product._id),
                    productName: item.productName,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                  }
                );
              });
            } else {
              console.log(`ProductDetail: Order ${index} has NO ITEMS`);
            }
          });

          // Filter orders that contain this product and are completed
          console.log("ProductDetail: Starting filtering process...");
          const eligibleOrders = allOrders.filter((order: any) => {
            console.log(
              `ProductDetail: === Filtering order ${
                order.orderNumber || order._id
              } ===`
            );

            // Check if order is completed
            const isCompleted = order.status === "completed";
            console.log(
              `ProductDetail: - Order status: "${order.status}", isCompleted: ${isCompleted}`
            );

            if (!isCompleted) {
              console.log(
                `ProductDetail: - Order REJECTED: Not completed (status: ${order.status})`
              );
              return false;
            }

            // Check if order has items
            if (!order.items || !Array.isArray(order.items)) {
              console.log(
                `ProductDetail: - Order REJECTED: No items or items is not an array`
              );
              return false;
            }

            if (order.items.length === 0) {
              console.log(
                `ProductDetail: - Order REJECTED: Items array is empty`
              );
              return false;
            }

            // Check if any item matches the current product
            const hasProduct = order.items.some((item: any) => {
              const exactMatch = item.productId === product._id;
              const stringMatch =
                String(item.productId) === String(product._id);
              const matches = exactMatch || stringMatch;
              console.log(
                `ProductDetail: - Checking item: productId="${item.productId}" vs currentProduct="${product._id}", matches=${matches}`
              );
              return matches;
            });

            console.log(
              `ProductDetail: - Order ${
                order.orderNumber || order._id
              }: hasMatchingProduct=${hasProduct}`
            );

            if (!hasProduct) {
              console.log(
                `ProductDetail: - Order REJECTED: No matching product found`
              );
              return false;
            }

            console.log(
              `ProductDetail: - Order ACCEPTED: Completed and has matching product`
            );
            return true;
          });

          console.log("ProductDetail: === FILTERING COMPLETE ===");
          console.log(
            "ProductDetail: Eligible orders for reviews:",
            eligibleOrders
          );
          console.log(
            "ProductDetail: Number of eligible orders:",
            eligibleOrders.length
          );

          setUserOrders(eligibleOrders);
          console.log(
            "ProductDetail: userOrders state updated with:",
            eligibleOrders.length,
            "orders"
          );
        } else {
          console.log(
            "ProductDetail: getUserOrders API call failed:",
            response
          );
          setUserOrders([]);
        }
      } catch (error: any) {
        console.error("ProductDetail: Error loading user orders:", error);
        setUserOrders([]);
      }
      console.log("=== LOAD USER ORDERS END ===");
    };

    loadUserOrders();
  }, [user, product]);

  useEffect(() => {
    const loadUserOrders = async () => {
      if (!user || !product) return;

      try {
        console.log("Loading user orders for review eligibility");
        const response = await getUserOrders();

        if (response.success) {
          // Filter orders that contain this product and are completed
          const eligibleOrders = response.data.orders.filter(
            (order: any) =>
              order.status === "completed" &&
              order.items.some((item: any) => item.productId === product._id)
          );
          setUserOrders(eligibleOrders);
          console.log("Eligible orders for reviews:", eligibleOrders);
        }
      } catch (error: any) {
        console.error("Error loading user orders:", error);
      }
    };

    loadUserOrders();
  }, [user, product]);

  const validateQuantity = (value: number) => {
    const minOrder = product?.minOrder || 1;
    if (value < minOrder) {
      setQuantityError(`Minimum order quantity is ${minOrder} units`);
      return false;
    } else {
      setQuantityError("");
      return true;
    }
  };

  const handleQuantityChange = (newQuantity: number) => {
    setQuantity(newQuantity);
    validateQuantity(newQuantity);
  };

  const handleQuantityInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = parseInt(e.target.value) || 0;
    setQuantity(value);
    validateQuantity(value);
  };

  const handleQuantityBlur = () => {
    const minOrder = product?.minOrder || 1;
    if (quantity < minOrder) {
      setQuantity(minOrder);
      setQuantityError("");
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;

    // Validate quantity before proceeding
    const minOrder = product.minOrder || 1;
    if (quantity < minOrder) {
      toast({
        title: "Invalid Quantity",
        description: `Minimum order quantity is ${minOrder} units`,
        variant: "destructive",
      });
      return;
    }

    // Validate selections
    if (product.colors && product.colors.length > 0 && !selectedColor) {
      toast({
        title: "Color Required",
        description: "Please select a color before adding to cart",
        variant: "destructive",
      });
      return;
    }

    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      toast({
        title: "Size Required",
        description: "Please select a size before adding to cart",
        variant: "destructive",
      });
      return;
    }

    try {
      const customization = {
        color: selectedColor,
        size: selectedSize,
      };

      await addItem(product._id, quantity, customization, product.price);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleRequestQuote = async () => {
    if (!product) return;

    // Validate quantity before proceeding
    const minOrder = product.minOrder || 1;
    if (quantity < minOrder) {
      toast({
        title: "Invalid Quantity",
        description: `Minimum order quantity is ${minOrder} units`,
        variant: "destructive",
      });
      return;
    }

    try {
      const customization = {
        color: selectedColor,
        size: selectedSize,
      };

      await requestQuote({
        productId: product._id,
        quantity,
        customization,
        message: `Quote request for ${product.name} - Quantity: ${quantity}, Color: ${selectedColor}, Size: ${selectedSize}`,
      });

      toast({
        title: "Quote requested",
        description: "Your quote request has been submitted successfully",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleOrderCreated = () => {
    setShowOrderForm(false);
    toast({
      title: "Success",
      description:
        "Order created successfully! You can view it in your orders page.",
    });
    navigate("/orders");
  };

  const handleCreateOrder = () => {
    // Validate selections before opening order form
    if (product.colors && product.colors.length > 0 && !selectedColor) {
      toast({
        title: "Color Required",
        description: "Please select a color before creating an order",
        variant: "destructive",
      });
      return;
    }

    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      toast({
        title: "Size Required",
        description: "Please select a size before creating an order",
        variant: "destructive",
      });
      return;
    }

    const minOrder = product.minOrder || 1;
    if (quantity < minOrder) {
      toast({
        title: "Invalid Quantity",
        description: `Minimum order quantity is ${minOrder} units`,
        variant: "destructive",
      });
      return;
    }

    setShowOrderForm(true);
  };

  const handleWriteReview = () => {
    if (userOrders.length === 0) {
      // toast({
      //   title: "Cannot Write Review",
      //   description: "You can only review products from completed orders",
      //   variant: "destructive",
      // });
      return;
    }

    if (userOrders.length === 1) {
      setSelectedOrderId(userOrders[0]._id);
    }
    setShowReviewForm(true);
  };

  const handleReviewCreated = () => {
    setShowReviewForm(false);
    setSelectedOrderId("");
    setReviewRefreshTrigger((prev) => prev + 1);
    toast({
      title: "Review Submitted",
      description: "Thank you for your review!",
    });
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-64"></div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-96 bg-gray-200 rounded"></div>
          <div className="space-y-4">
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-6 bg-gray-200 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Product not found</h1>
        <Button onClick={() => navigate("/products")}>Back to Products</Button>
      </div>
    );
  }

  const isQuantityValid = !quantityError && quantity >= (product.minOrder || 1);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate("/products")}
          className="p-0 h-auto"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Products
        </Button>
      </div>

      {/* Product Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images && product.images.length > 0 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((image: string, index: number) => (
                <div
                  key={index}
                  className="aspect-square rounded-lg overflow-hidden bg-gray-100"
                >
                  <img
                    src={image}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover cursor-pointer hover:opacity-80"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(product.rating)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
                <span className="text-sm text-muted-foreground ml-2">
                  ({product.reviews} reviews)
                </span>
              </div>
            </div>
            <p className="text-2xl font-bold text-blue-600 mb-4">
              Rs.{product.price}
            </p>
            <p className="text-muted-foreground mb-6">{product.description}</p>
          </div>

          {/* Product Options */}
          <div className="space-y-4">
            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Color <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  {product.colors.map((color: string) => (
                    <Button
                      key={color}
                      variant={selectedColor === color ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Size <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  {product.sizes.map((size: string) => (
                    <Button
                      key={size}
                      variant={selectedSize === size ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <label className="text-sm font-medium mb-2 block">Quantity</label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleQuantityChange(quantity - 1)}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={handleQuantityInputChange}
                  onBlur={handleQuantityBlur}
                  className={`w-20 text-center ${
                    quantityError ? "border-red-500 focus:border-red-500" : ""
                  }`}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleQuantityChange(quantity + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-1 min-h-[20px]">
                {quantityError ? (
                  <div className="flex items-center gap-1 text-xs text-red-500">
                    <AlertCircle className="h-3 w-3" />
                    {quantityError}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Minimum order: {product.minOrder} units
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-row gap-3">
            <Button
              className="flex-1"
              // variant="outline"
              onClick={handleAddToCart}
              disabled={!isQuantityValid}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              Add to Cart
            </Button>

            {/* <Dialog open={showOrderForm} onOpenChange={setShowOrderForm}>
              <DialogTrigger asChild>
                <Button
                  className="flex-1"
                  // variant="outline"
                  onClick={handleCreateOrder}
                  disabled={!isQuantityValid}
                >
                  Create Order
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create Order</DialogTitle>
                </DialogHeader>
                <OrderForm
                  productId={product._id}
                  productName={product.name}
                  productPrice={product.price}
                  minOrder={product.minOrder}
                  availableColors={product.colors}
                  availableSizes={product.sizes}
                  initialColor={selectedColor}
                  initialSize={selectedSize}
                  initialQuantity={quantity}
                  onOrderCreated={handleOrderCreated}
                  onCancel={() => setShowOrderForm(false)}
                />
              </DialogContent>
            </Dialog> */}

            <Dialog open={showReviewForm} onOpenChange={setShowReviewForm}>
              <DialogTrigger asChild>
                <Button
                  className="flex-1"
                  variant="outline"
                  onClick={handleWriteReview}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Write a Review
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Write a Review</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  {userOrders.length > 1 && (
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Select Order (Optional)
                      </label>
                      <Select
                        value={selectedOrderId}
                        onValueChange={setSelectedOrderId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose an order (optional)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">No specific order</SelectItem>
                          {userOrders.map((order) => (
                            <SelectItem key={order._id} value={order._id}>
                              Order #{order.orderNumber} -{" "}
                              {new Date(order.createdAt).toLocaleDateString()}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <ReviewForm
                    productId={product._id}
                    orderId={
                      selectedOrderId ||
                      (userOrders.length === 1 ? userOrders[0]._id : null)
                    }
                    productName={product.name}
                    onReviewCreated={handleReviewCreated}
                    onCancel={() => setShowReviewForm(false)}
                  />
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Product Features */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t">
            <div className="text-center">
              <Package className="h-6 w-6 mx-auto mb-2 text-blue-600" />
              <p className="text-sm font-medium">Bulk Orders</p>
              <p className="text-xs text-muted-foreground">
                Min {product.minOrder}
              </p>
            </div>
            <div className="text-center">
              <Truck className="h-6 w-6 mx-auto mb-2 text-blue-600" />
              <p className="text-sm font-medium">Fast Shipping</p>
              <p className="text-xs text-muted-foreground">
                {product.leadTime || "5-7 days"}
              </p>
            </div>
            <div className="text-center">
              <Shield className="h-6 w-6 mx-auto mb-2 text-blue-600" />
              <p className="text-sm font-medium">Quality Assured</p>
              <p className="text-xs text-muted-foreground">Certified</p>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
        <CardContent className="p-6">
          <Tabs defaultValue="specifications" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="specifications">Specifications</TabsTrigger>
              <TabsTrigger value="care">Care Instructions</TabsTrigger>
              <TabsTrigger value="reviews">
                Reviews ({product.reviews})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="specifications" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-3">Product Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Material:</span>
                      <span>{product.material?.name || "Cotton"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Weight:</span>
                      <span>{product.weight || "180 GSM"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Origin:</span>
                      <span>{product.origin || "Made in USA"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Certification:
                      </span>
                      <span>
                        {product.certification || "OEKO-TEX Standard 100"}
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-3">Available Options</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Colors:</span>
                      <div className="flex gap-1 mt-1">
                        {product.colors?.map((color: string) => (
                          <Badge
                            key={color}
                            variant="secondary"
                            className="text-xs"
                          >
                            {color}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Sizes:</span>
                      <div className="flex gap-1 mt-1">
                        {product.sizes?.map((size: string) => (
                          <Badge
                            key={size}
                            variant="secondary"
                            className="text-xs"
                          >
                            {size}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="care" className="mt-6">
              <div className="prose prose-sm max-w-none">
                <h3 className="font-semibold mb-3">Care Instructions</h3>
                <p className="text-muted-foreground">
                  {product.care ||
                    "Machine wash cold with like colors. Tumble dry low. Do not bleach. Iron on low heat if needed."}
                </p>
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <ReviewList
                productId={product._id}
                refreshTrigger={reviewRefreshTrigger}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
