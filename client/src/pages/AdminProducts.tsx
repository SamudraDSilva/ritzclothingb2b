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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/useToast";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  getMaterials,
} from "@/api/products";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Package,
  Upload,
  Image as ImageIcon,
} from "lucide-react";

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  material: string;
  colors: string[];
  sizes: string[];
  minOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  rating: number;
  reviews: number;
}

interface Category {
  _id: string;
  name: string;
}

interface Material {
  _id: string;
  name: string;
}

const ProductForm = ({
  formData,
  setFormData,
  categories,
  materials,
  imagePreview,
  setImagePreview,
  setImageFile,
  isEdit = false,
}: {
  formData: any;
  setFormData: (data: any) => void;
  categories: Category[];
  materials: Material[];
  imagePreview: string;
  setImagePreview: (preview: string) => void;
  setImageFile: (file: File | null) => void;
  isEdit?: boolean;
}) => {
  const { toast } = useToast();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setFormData((prev: any) => ({
          ...prev,
          image: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Predefined options for sizes and colors
  const sizeOptions = ["XS", "S", "M", "L", "XL", "XXL"];
  const colorOptions = [
    "White",
    "Black",
    "Navy",
    "Red",
    "Blue",
    "Green",
    "Yellow",
    "Gray",
  ];

  // Check for unmatched sizes or colors
  const unmatchedSizes = formData.sizes.filter(
    (size: string) => !sizeOptions.includes(size)
  );
  const unmatchedColors = formData.colors.filter(
    (color: string) => !colorOptions.includes(color)
  );

  useEffect(() => {
    if (isEdit && (unmatchedSizes.length > 0 || unmatchedColors.length > 0)) {
      console.log("Unmatched sizes:", unmatchedSizes);
      console.log("Unmatched colors:", unmatchedColors);
      toast({
        title: "Warning",
        description: `Some product sizes (${unmatchedSizes.join(
          ", "
        )}) or colors (${unmatchedColors.join(
          ", "
        )}) are not in the predefined options and won't be displayed as selected.`,
        variant: "destructive",
      });
    }
  }, [unmatchedSizes, unmatchedColors, isEdit, toast]);

  const handleSizeChange = (size: string, checked: boolean) => {
    console.log(`Size ${size} checked: ${checked}`);
    setFormData((prev: any) => {
      const newSizes = checked
        ? [...prev.sizes, size]
        : prev.sizes.filter((s: string) => s !== size);
      console.log("Updated sizes:", newSizes);
      return { ...prev, sizes: newSizes };
    });
  };

  const handleColorChange = (color: string, checked: boolean) => {
    console.log(`Color ${color} checked: ${checked}`);
    setFormData((prev: any) => {
      const newColors = checked
        ? [...prev.colors, color]
        : prev.colors.filter((c: string) => c !== color);
      console.log("Updated colors:", newColors);
      return { ...prev, colors: newColors };
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Product Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) =>
              setFormData((prev: any) => ({ ...prev, name: e.target.value }))
            }
            placeholder="Enter product name"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price">Price *</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={formData.price}
            onChange={(e) =>
              setFormData((prev: any) => ({ ...prev, price: e.target.value }))
            }
            placeholder="0.00"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description *</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) =>
            setFormData((prev: any) => ({
              ...prev,
              description: e.target.value,
            }))
          }
          placeholder="Enter product description"
          rows={3}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="image">Product Image *</Label>
        <div className="flex items-center space-x-4">
          <Input
            id="image-file"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => document.getElementById("image-file")?.click()}
          >
            <Upload className="h-4 w-4 mr-2" />
            Choose Image
          </Button>
        </div>
        {imagePreview && (
          <div className="mt-2">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-32 h-32 object-cover rounded-lg border"
            />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="image-url">Or enter image URL</Label>
          <Input
            id="image-url"
            value={formData.image}
            onChange={(e) => {
              setFormData((prev: any) => ({ ...prev, image: e.target.value }));
              setImagePreview(e.target.value);
            }}
            placeholder="https://example.com/image.jpg"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <Select
            value={formData.category}
            onValueChange={(value) =>
              setFormData((prev: any) => ({ ...prev, category: value }))
            }
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category._id} value={category.name}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="material">Material *</Label>
          <Select
            value={formData.material}
            onValueChange={(value) =>
              setFormData((prev: any) => ({ ...prev, material: value }))
            }
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select material" />
            </SelectTrigger>
            <SelectContent>
              {materials.map((material) => (
                <SelectItem key={material._id} value={material.name}>
                  {material.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Sizes</Label>
        {unmatchedSizes.length > 0 && (
          <p className="text-sm text-destructive">
            Unmatched sizes from product: {unmatchedSizes.join(", ")}
          </p>
        )}
        <div className="grid grid-cols-3 gap-2">
          {sizeOptions.map((size) => (
            <div key={size} className="flex items-center space-x-2">
              <Checkbox
                id={`size-${size}`}
                checked={formData.sizes.includes(size)}
                onCheckedChange={(checked) =>
                  handleSizeChange(size, checked as boolean)
                }
              />
              <Label htmlFor={`size-${size}`}>{size}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Colors</Label>
        {unmatchedColors.length > 0 && (
          <p className="text-sm text-destructive">
            Unmatched colors from product: {unmatchedColors.join(", ")}
          </p>
        )}
        <div className="grid grid-cols-3 gap-2">
          {colorOptions.map((color) => (
            <div key={color} className="flex items-center space-x-2">
              <Checkbox
                id={`color-${color}`}
                checked={formData.colors.includes(color)}
                onCheckedChange={(checked) =>
                  handleColorChange(color, checked as boolean)
                }
              />
              <Label htmlFor={`color-${color}`}>{color}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="minOrder">Minimum Order Quantity *</Label>
        <Input
          id="minOrder"
          type="number"
          min="1"
          value={formData.minOrder}
          onChange={(e) =>
            setFormData((prev: any) => ({ ...prev, minOrder: e.target.value }))
          }
          placeholder="50"
          required
        />
      </div>
    </div>
  );
};

export function AdminProducts() {
  console.log("AdminProducts: Component function called");

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const { toast } = useToast();

  console.log("AdminProducts: State initialized", {
    productsLength: products.length,
    categoriesLength: categories.length,
    materialsLength: materials.length,
    loading,
    searchTerm,
  });

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    category: "",
    material: "",
    colors: [] as string[],
    sizes: [] as string[],
    minOrder: "",
    isActive: true,
    isFeatured: false,
  });

  useEffect(() => {
    console.log("AdminProducts: useEffect triggered");
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      console.log("AdminProducts: fetchData started");
      setLoading(true);
      console.log("AdminProducts: Fetching data...");

      const [productsResponse, categoriesResponse, materialsResponse] =
        await Promise.all([getProducts(), getCategories(), getMaterials()]);

      console.log("AdminProducts: All API calls completed");
      console.log("AdminProducts: Products response:", productsResponse);
      console.log("AdminProducts: Categories response:", categoriesResponse);
      console.log("AdminProducts: Materials response:", materialsResponse);

      if (productsResponse.success) {
        console.log(
          "AdminProducts: Setting products:",
          productsResponse.data.products
        );
        setProducts(productsResponse.data.products || []);
      }

      if (categoriesResponse.success) {
        console.log(
          "AdminProducts: Setting categories:",
          categoriesResponse.data.categories
        );
        setCategories(categoriesResponse.data.categories || []);
      }

      if (materialsResponse.success) {
        console.log(
          "AdminProducts: Setting materials:",
          materialsResponse.data.materials
        );
        setMaterials(materialsResponse.data.materials || []);
      }

      console.log("AdminProducts: About to set loading to false");
    } catch (error: any) {
      console.error("AdminProducts: Error in fetchData:", error);
      console.error("AdminProducts: Error stack:", error.stack);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch data",
        variant: "destructive",
      });
    } finally {
      console.log("AdminProducts: Setting loading to false");
      setLoading(false);
    }
  };

  const resetForm = () => {
    console.log("AdminProducts: resetForm called");
    setFormData({
      name: "",
      description: "",
      price: "",
      image: "",
      category: "",
      material: "",
      colors: [] as string[],
      sizes: [] as string[],
      minOrder: "",
      isActive: true,
      isFeatured: false,
    });
    setImagePreview("");
    setImageFile(null);
  };

  const handleCreate = async () => {
    console.log("AdminProducts: handleCreate called");
    try {
      // Validate form
      if (!formData.name.trim()) {
        toast({
          title: "Validation Error",
          description: "Product name is required",
          variant: "destructive",
        });
        return;
      }

      if (!formData.description.trim()) {
        toast({
          title: "Validation Error",
          description: "Product description is required",
          variant: "destructive",
        });
        return;
      }

      if (!formData.price || parseFloat(formData.price) <= 0) {
        toast({
          title: "Validation Error",
          description: "Valid price is required",
          variant: "destructive",
        });
        return;
      }

      if (!formData.image.trim()) {
        toast({
          title: "Validation Error",
          description: "Product image is required",
          variant: "destructive",
        });
        return;
      }

      if (!formData.category || !formData.category.trim()) {
        toast({
          title: "Validation Error",
          description: "Please select a category",
          variant: "destructive",
        });
        return;
      }

      if (!formData.material || !formData.material.trim()) {
        toast({
          title: "Validation Error",
          description: "Please select a material",
          variant: "destructive",
        });
        return;
      }

      if (!formData.minOrder || parseInt(formData.minOrder) <= 0) {
        toast({
          title: "Validation Error",
          description: "Valid minimum order quantity is required",
          variant: "destructive",
        });
        return;
      }

      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        image: formData.image,
        category: formData.category,
        material: formData.material,
        minOrder: parseInt(formData.minOrder),
        colors: formData.colors,
        sizes: formData.sizes,
        isActive: formData.isActive,
        isFeatured: formData.isFeatured,
      };

      console.log("AdminProducts: Creating product with data:", productData);

      const response = await createProduct(productData);

      if (response.success) {
        toast({
          title: "Success",
          description: "Product created successfully",
        });
        setIsCreateDialogOpen(false);
        resetForm();
        fetchData();
      }
    } catch (error: any) {
      console.error("AdminProducts: Error creating product:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create product",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (product: Product) => {
    console.log("AdminProducts: handleEdit called with product:", {
      id: product._id,
      name: product.name,
      colors: product.colors,
      sizes: product.sizes,
    });
    setEditingProduct(product);
    const normalizedColors = Array.isArray(product.colors)
      ? product.colors.map((c) => c.trim().toLowerCase())
      : [];
    const normalizedSizes = Array.isArray(product.sizes)
      ? product.sizes.map((s) => s.trim().toUpperCase())
      : [];
    console.log("Normalized colors:", normalizedColors);
    console.log("Normalized sizes:", normalizedSizes);
    setFormData({
      name: product.name || "",
      description: product.description || "",
      price: product.price?.toString() || "",
      image: product.image || "",
      category: product.category || "",
      material: product.material || "",
      colors: normalizedColors,
      sizes: normalizedSizes,
      minOrder: product.minOrder?.toString() || "",
      isActive: product.isActive ?? true,
      isFeatured: product.isFeatured ?? false,
    });
    setImagePreview(product.image || "");
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    console.log("AdminProducts: handleUpdate called");
    if (!editingProduct) return;

    try {
      if (!formData.name.trim()) {
        toast({
          title: "Validation Error",
          description: "Product name is required",
          variant: "destructive",
        });
        return;
      }

      if (!formData.description.trim()) {
        toast({
          title: "Validation Error",
          description: "Product description is required",
          variant: "destructive",
        });
        return;
      }

      if (!formData.price || parseFloat(formData.price) <= 0) {
        toast({
          title: "Validation Error",
          description: "Valid price is required",
          variant: "destructive",
        });
        return;
      }

      if (!formData.image.trim()) {
        toast({
          title: "Validation Error",
          description: "Product image is required",
          variant: "destructive",
        });
        return;
      }

      if (!formData.category || !formData.category.trim()) {
        toast({
          title: "Validation Error",
          description: "Please select a category",
          variant: "destructive",
        });
        return;
      }

      if (!formData.material || !formData.material.trim()) {
        toast({
          title: "Validation Error",
          description: "Please select a material",
          variant: "destructive",
        });
        return;
      }

      if (!formData.minOrder || parseInt(formData.minOrder) <= 0) {
        toast({
          title: "Validation Error",
          description: "Valid minimum order quantity is required",
          variant: "destructive",
        });
        return;
      }

      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        image: formData.image,
        category: formData.category,
        material: formData.material,
        minOrder: parseInt(formData.minOrder),
        colors: formData.colors,
        sizes: formData.sizes,
        isActive: formData.isActive,
        isFeatured: formData.isFeatured,
      };

      console.log("AdminProducts: Updating product with data:", productData);

      const response = await updateProduct(editingProduct._id, productData);

      if (response.success) {
        toast({
          title: "Success",
          description: "Product updated successfully",
        });
        setIsEditDialogOpen(false);
        setEditingProduct(null);
        resetForm();
        fetchData();
      }
    } catch (error: any) {
      console.error("AdminProducts: Error updating product:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update product",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (productId: string) => {
    console.log("AdminProducts: handleDelete called with id:", productId);

    if (!confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const response = await deleteProduct(productId);

      if (response.success) {
        toast({
          title: "Success",
          description: "Product deleted successfully",
        });
        fetchData();
      }
    } catch (error: any) {
      console.error("AdminProducts: Error deleting product:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete product",
        variant: "destructive",
      });
    }
  };

  console.log("AdminProducts: About to render, current state:", {
    loading,
    productsLength: products.length,
    categoriesLength: categories.length,
    materialsLength: materials.length,
  });

  if (loading) {
    console.log("AdminProducts: Rendering loading state");
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading products...</p>
        </div>
      </div>
    );
  }

  console.log("AdminProducts: Rendering main component");

  const filteredProducts = products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  console.log("AdminProducts: Filtered products:", filteredProducts.length);

  return (
    <div className="space-y-6">
      {console.log("AdminProducts: Rendering JSX")}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Product Management</h1>
          <p className="text-muted-foreground">Manage your product catalog</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Product</DialogTitle>
              <DialogDescription>
                Add a new product to your catalog. All fields marked with * are
                required.
              </DialogDescription>
            </DialogHeader>
            <ProductForm
              formData={formData}
              setFormData={setFormData}
              categories={categories}
              materials={materials}
              imagePreview={imagePreview}
              setImagePreview={setImagePreview}
              setImageFile={setImageFile}
            />
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreate}>Create Product</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
          <Link
            key={product._id}
            to={`/products/${product._id}`}
            className="block"
          >
            <Card className="overflow-hidden hover:bg-accent transition-colors">
              <div className="aspect-square relative">
                <img
                  src={
                    product.image ||
                    "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop&crop=center"
                  }
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src =
                      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop&crop=center";
                  }}
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  {product.isFeatured && (
                    <Badge variant="secondary">Featured</Badge>
                  )}
                  {/* <Badge variant={product.isActive ? "default" : "destructive"}>
                    {product.isActive ? "Active" : "Inactive"}
                  </Badge> */}
                </div>
              </div>
              <CardHeader>
                <CardTitle className="line-clamp-1">{product.name}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {product.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold">
                      Rs. {product.price}
                    </span>
                    <Badge variant="outline">Min: {product.minOrder}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <p>Category: {product.category}</p>
                    <p>Material: {product.material}</p>
                    <p>
                      Rating: {product.rating} ({product.reviews} reviews)
                    </p>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        handleEdit(product);
                      }}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={(e) => {
                        e.preventDefault();
                        handleDelete(product._id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Package className="h-16 w-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No products found</h2>
            <p className="text-muted-foreground text-center mb-4">
              {searchTerm
                ? "Try adjusting your search terms"
                : "Start by adding your first product"}
            </p>
          </CardContent>
        </Card>
      )}

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>
              Update product information. All fields marked with * are required.
            </DialogDescription>
          </DialogHeader>
          <ProductForm
            formData={formData}
            setFormData={setFormData}
            categories={categories}
            materials={materials}
            imagePreview={imagePreview}
            setImagePreview={setImagePreview}
            setImageFile={setImageFile}
            isEdit={true}
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={handleUpdate}>Update Product</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
