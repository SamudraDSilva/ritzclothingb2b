import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/useToast';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import {
  getProduct, // Changed from getProductById to getProduct
  getProductCategories,
  getProductMaterials
} from '@/api/products';
import { createOrder } from '@/api/orders';
import { requestQuote } from '@/api/quotes';
import { getProductReviews, createReview } from '@/api/reviews';
import { OrderForm } from '@/components/OrderForm';
import { ReviewForm } from '@/components/ReviewForm';
import { ReviewList } from '@/components/ReviewList';
import { Star, ShoppingCart, MessageSquare, Heart, Share2, ZoomIn } from 'lucide-react';

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const { toast } = useToast();
  const { addItem } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    if (id) {
      fetchProductDetails();
      fetchReviews();
    }
  }, [id]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const response = await getProduct(id!); // Using getProduct instead of getProductById
      
      if (response.success) {
        const productData = response.data.product;
        setProduct(productData);
        
        // Set default selections
        if (productData.colors && productData.colors.length > 0) {
          setSelectedColor(productData.colors[0]);
        }
        if (productData.sizes && productData.sizes.length > 0) {
          setSelectedSize(productData.sizes[0]);
        }
        if (productData.minOrder) {
          setQuantity(productData.minOrder);
        }
      }
    } catch (error: any) {
      console.error('Error fetching product details:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch product details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await getProductReviews(id!);
      if (response.success) {
        setReviews(response.data.reviews);
      }
    } catch (error: any) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleAddToCart = async () => {
    try {
      await addItem({
        productId: product._id,
        quantity,
        customization: {
          color: selectedColor,
          size: selectedSize
        }
      });

      toast({
        title: "Success",
        description: `${product.name} added to cart`,
      });
    } catch (error: any) {
      console.error('Error adding to cart:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add item to cart",
        variant: "destructive",
      });
    }
  };

  const handleRequestQuote = async () => {
    try {
      const response = await requestQuote({
        productId: product._id,
        quantity,
        color: selectedColor,
        size: selectedSize,
        customization: {
          logo: false,
          logoPosition: '',
          logoFile: ''
        },
        specialRequirements: ''
      });

      if (response.success) {
        toast({
          title: "Success",
          description: "Quote request submitted successfully",
        });
      }
    } catch (error: any) {
      console.error('Error requesting quote:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to request quote",
        variant: "destructive",
      });
    }
  };

  const handleReviewSubmitted = () => {
    setShowReviewForm(false);
    fetchReviews();
    toast({
      title: "Success",
      description: "Review submitted successfully",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
        <p className="text-muted-foreground mb-4">The product you're looking for doesn't exist.</p>
        <Button onClick={() => navigate('/products')}>
          Browse Products
        </Button>
      </div>
    );
  }

  const images = product.images && product.images.length > 0 ? product.images : [product.image];

  return (
    <div className="space-y-6">
      {/* Product Header */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-lg border">
            <img
              src={images[selectedImage] || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop&crop=center'}
              alt={product.name}
              className="w-full h-full object-cover cursor-zoom-in"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop&crop=center';
              }}
            />
          </div>
          
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((image: string, index: number) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded border-2 overflow-hidden ${
                    selectedImage === index ? 'border-primary' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={image || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=80&h=80&fit=crop&crop=center'}
                    alt={`${product.name} ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=80&h=80&fit=crop&crop=center';
                    }}
                  />
                </button>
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
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-medium">{product.rating || 0}</span>
                <span className="text-muted-foreground">({product.reviews || 0} reviews)</span>
              </div>
              <Badge variant="outline">
                {product.category?.name || product.category}
              </Badge>
              <Badge variant="secondary">
                {product.material?.name || product.material}
              </Badge>
            </div>
            <p className="text-muted-foreground text-lg">{product.description}</p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-3xl font-bold">${product.price}</div>
              <div className="text-sm text-muted-foreground">per unit</div>
              <div className="text-sm text-muted-foreground">
                Minimum order: {product.minOrder} units
              </div>
            </div>

            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <Label className="text-base font-medium">Color</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {product.colors.map((color: string) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-2 rounded border text-sm ${
                        selectedColor === color
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <Label className="text-base font-medium">Size</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {product.sizes.map((size: string) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-3 py-2 rounded border text-sm ${
                        selectedSize === size
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <Label htmlFor="quantity" className="text-base font-medium">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min={product.minOrder}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || product.minOrder)}
                className="w-32 mt-2"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button onClick={handleAddToCart} className="flex-1">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add to Cart
              </Button>
              <Button variant="outline" onClick={handleRequestQuote} className="flex-1">
                <MessageSquare className="h-4 w-4 mr-2" />
                Request Quote
              </Button>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" size="sm">
                <Heart className="h-4 w-4 mr-2" />
                Add to Wishlist
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="details">Product Details</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
          <TabsTrigger value="order">Place Order</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Product Specifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="font-medium">Material</Label>
                  <p className="text-muted-foreground">{product.material?.name || product.material}</p>
                </div>
                <div>
                  <Label className="font-medium">Category</Label>
                  <p className="text-muted-foreground">{product.category?.name || product.category}</p>
                </div>
                {product.weight && (
                  <div>
                    <Label className="font-medium">Weight</Label>
                    <p className="text-muted-foreground">{product.weight}</p>
                  </div>
                )}
                {product.care && (
                  <div>
                    <Label className="font-medium">Care Instructions</Label>
                    <p className="text-muted-foreground">{product.care}</p>
                  </div>
                )}
                {product.leadTime && (
                  <div>
                    <Label className="font-medium">Lead Time</Label>
                    <p className="text-muted-foreground">{product.leadTime}</p>
                  </div>
                )}
                {product.origin && (
                  <div>
                    <Label className="font-medium">Origin</Label>
                    <p className="text-muted-foreground">{product.origin}</p>
                  </div>
                )}
                {product.certification && (
                  <div>
                    <Label className="font-medium">Certification</Label>
                    <p className="text-muted-foreground">{product.certification}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reviews" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Customer Reviews</h3>
            {user && (
              <Button onClick={() => setShowReviewForm(true)}>
                Write a Review
              </Button>
            )}
          </div>

          {showReviewForm && (
            <Card>
              <CardHeader>
                <CardTitle>Write a Review</CardTitle>
              </CardHeader>
              <CardContent>
                <ReviewForm
                  productId={product._id}
                  onSubmit={handleReviewSubmitted}
                  onCancel={() => setShowReviewForm(false)}
                />
              </CardContent>
            </Card>
          )}

          <ReviewList reviews={reviews} />
        </TabsContent>

        <TabsContent value="order" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Place Custom Order</CardTitle>
              <CardDescription>
                Submit a detailed order with custom requirements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <OrderForm
                product={product}
                defaultColor={selectedColor}
                defaultSize={selectedSize}
                defaultQuantity={quantity}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}