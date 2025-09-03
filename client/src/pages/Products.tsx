import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/useToast";
import { getProducts, getCategories } from "@/api/products";
import { useCart } from "@/contexts/CartContext";
import {
  Search,
  Filter,
  SlidersHorizontal,
  Grid3X3,
  List,
  ShoppingCart,
  Star,
  Package,
} from "lucide-react";

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
  minOrder: number;
  material: string;
}

interface Category {
  _id: string;
  name: string;
  count: number;
}

export function Products() {
  // Initialize with empty arrays to prevent undefined errors
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("popularity");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { toast } = useToast();
  const { addItem } = useCart();

  console.log("=== Products Page Render ===");
  console.log("Current state - loading:", loading);
  console.log("Current state - products:", products);
  console.log("Current state - categories:", categories);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    console.log("=== Products Page: Loading data START ===");
    setLoading(true);

    try {
      console.log("=== Products Page: Making API calls ===");

      const [productsResponse, categoriesResponse] = await Promise.all([
        getProducts({
          search: searchTerm,
          category: selectedCategory === "all" ? "" : selectedCategory,
          sortBy,
        }),
        getCategories(),
      ]);

      console.log("Products API response:", productsResponse);
      console.log("Categories API response:", categoriesResponse);

      // Set products with proper validation
      if (
        productsResponse &&
        productsResponse.success &&
        productsResponse.data &&
        Array.isArray(productsResponse.data.products)
      ) {
        console.log(
          "Setting products - count:",
          productsResponse.data.products.length
        );
        setProducts(productsResponse.data.products);
      } else {
        console.log("Products response invalid, setting empty array");
        setProducts([]);
      }

      // Set categories with proper validation
      if (
        categoriesResponse &&
        categoriesResponse.success &&
        categoriesResponse.data &&
        Array.isArray(categoriesResponse.data.categories)
      ) {
        console.log(
          "Setting categories - count:",
          categoriesResponse.data.categories.length
        );
        setCategories(categoriesResponse.data.categories);
      } else {
        console.log("Categories response invalid, setting empty array");
        setCategories([]);
      }

      console.log("=== Products Page: Data loaded successfully ===");
    } catch (error: any) {
      console.error("=== Products Page: ERROR loading data ===");
      console.error("Error details:", error);
      console.error("Error message:", error.message);

      // Ensure we have empty arrays even on error
      setProducts([]);
      setCategories([]);

      toast({
        title: "Error",
        description: error.message || "Failed to load products",
        variant: "destructive",
      });
    } finally {
      console.log("=== Products Page: Setting loading to false ===");
      setLoading(false);
    }
  };

  const handleSearch = () => {
    console.log("=== Products Page: Handling search ===");
    console.log("Search term:", searchTerm);
    console.log("Selected category:", selectedCategory);
    console.log("Sort by:", sortBy);
    loadData();
  };

  const handleAddToCart = async (
    productId: string,
    event: React.MouseEvent
  ) => {
    event.preventDefault(); // Prevent Link navigation when clicking Add to Cart
    try {
      console.log("=== Products Page: Adding to cart ===");
      console.log("Product ID:", productId);

      await addItem(productId, 1);
    } catch (error: any) {
      console.error("=== Products Page: ERROR adding to cart ===");
      console.error("Error:", error);

      toast({
        title: "Error",
        description: error.message || "Failed to add to cart",
        variant: "destructive",
      });
    }
  };

  console.log(
    "=== Products Page: Before render - products length:",
    products.length
  );
  console.log(
    "=== Products Page: Before render - categories length:",
    categories.length
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Products</h1>
          <p className="text-muted-foreground">
            Discover our premium clothing collection for bulk orders
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("grid")}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSearch()}
              className="pl-10"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category._id} value={category.name}>
                  {category.name}
                  {/* ({category.count}) */}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popularity">Popularity</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="rating">Rating</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleSearch}>
            <Filter className="h-4 w-4 mr-2" />
            Apply
          </Button>
        </div>
      </div>

      {/* Products Grid/List */}
      {products.length > 0 ? (
        <div
          className={
            viewMode === "grid"
              ? "grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              : "space-y-4"
          }
        >
          {products.map((product) => (
            <Link
              key={product._id}
              to={`/products/${product._id}`}
              className="block"
            >
              <Card className={viewMode === "list" ? "flex" : ""}>
                <div
                  className={
                    viewMode === "list"
                      ? "w-48 flex-shrink-0"
                      : "aspect-square relative"
                  }
                >
                  <img
                    src={
                      product.image ||
                      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop&crop=center"
                    }
                    alt={product.name}
                    className="w-full h-full object-cover rounded-lg"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src =
                        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop&crop=center";
                    }}
                  />
                  {/* <Button
                    size="sm"
                    variant="secondary"
                    className="absolute top-2 right-2"
                    onClick={(e) => handleAddToCart(product._id, e)}
                  >
                    <ShoppingCart className="h-4 w-4" />
                  </Button> */}
                </div>

                <div className="flex-1">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="line-clamp-2">
                        {product.name}
                      </CardTitle>
                      <Badge variant="outline">{product.category}</Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {product.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-bold">
                          Rs.{product.price}
                        </span>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="ml-1 text-sm">
                            {product.rating} ({product.reviews})
                          </span>
                        </div>
                      </div>

                      <div className="text-sm text-muted-foreground">
                        <p>Material: {product.material}</p>
                        <p>Min Order: {product.minOrder} pieces</p>
                      </div>

                      <Separator />
                    </div>
                  </CardContent>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Package className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No products found</h2>
            <p className="text-muted-foreground text-center mb-4">
              Try adjusting your search terms or filters
            </p>
            <Button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
                setSortBy("popularity");
                loadData();
              }}
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
