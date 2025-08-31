import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/useToast';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductCategories,
  getProductMaterials,
  getDefaultProductOptions
} from '@/api/products';
import { Plus, Edit, Trash2, Eye } from 'lucide-react';

export function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [defaultOptions, setDefaultOptions] = useState<{ colors: string[], sizes: string[] }>({ colors: [], sizes: [] });
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    images: [''],
    category: '',
    material: '',
    colors: [''],
    sizes: [''],
    minOrder: '',
    weight: '',
    care: '',
    leadTime: '',
    origin: '',
    certification: ''
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsResponse, categoriesResponse, materialsResponse, defaultOptionsResponse] = await Promise.all([
        getProducts(),
        getProductCategories(),
        getProductMaterials(),
        getDefaultProductOptions()
      ]);

      if (productsResponse.success) {
        setProducts(productsResponse.data.products);
      }

      if (categoriesResponse.success) {
        setCategories(categoriesResponse.data.categories);
      }

      if (materialsResponse.success) {
        setMaterials(materialsResponse.data.materials);
      }

      if (defaultOptionsResponse.success) {
        setDefaultOptions(defaultOptionsResponse.data);
      }
    } catch (error: any) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      image: '',
      images: [''],
      category: '',
      material: '',
      colors: defaultOptions.colors.slice(0, 5) || ['White', 'Black', 'Navy', 'Gray', 'Red'],
      sizes: defaultOptions.sizes.slice(0, 6) || ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      minOrder: '',
      weight: '',
      care: '',
      leadTime: '',
      origin: '',
      certification: ''
    });
    setEditingProduct(null);
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price?.toString() || '',
      image: product.image || '',
      images: product.images || [''],
      category: product.category?._id || product.category || '',
      material: product.material?._id || product.material || '',
      colors: product.colors || defaultOptions.colors.slice(0, 5) || ['White', 'Black', 'Navy', 'Gray', 'Red'],
      sizes: product.sizes || defaultOptions.sizes.slice(0, 6) || ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      minOrder: product.minOrder?.toString() || '',
      weight: product.weight || '',
      care: product.care || '',
      leadTime: product.leadTime || '',
      origin: product.origin || '',
      certification: product.certification || ''
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        minOrder: parseInt(formData.minOrder),
        images: formData.images.filter(img => img.trim() !== ''),
        colors: formData.colors.filter(color => color.trim() !== ''),
        sizes: formData.sizes.filter(size => size.trim() !== '')
      };

      let response;
      if (editingProduct) {
        response = await updateProduct(editingProduct._id, productData);
      } else {
        response = await createProduct(productData);
      }

      if (response.success) {
        toast({
          title: "Success",
          description: response.message,
        });
        setDialogOpen(false);
        resetForm();
        fetchData();
      }
    } catch (error: any) {
      console.error('Error saving product:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save product",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const response = await deleteProduct(productId);
      if (response.success) {
        toast({
          title: "Success",
          description: response.message,
        });
        fetchData();
      }
    } catch (error: any) {
      console.error('Error deleting product:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete product",
        variant: "destructive",
      });
    }
  };

  const addArrayField = (field: 'images' | 'colors' | 'sizes') => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const updateArrayField = (field: 'images' | 'colors' | 'sizes', index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const removeArrayField = (field: 'images' | 'colors' | 'sizes', index: number) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const useDefaultColors = () => {
    setFormData(prev => ({
      ...prev,
      colors: [...defaultOptions.colors.slice(0, 10)]
    }));
  };

  const useDefaultSizes = () => {
    setFormData(prev => ({
      ...prev,
      sizes: [...defaultOptions.sizes.slice(0, 8)]
    }));
  };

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
          <h1 className="text-3xl font-bold">Product Management</h1>
          <p className="text-muted-foreground">Manage your product catalog</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
              <DialogDescription>
                {editingProduct ? 'Update product information' : 'Fill in the product details below'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="price">Price *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category._id} value={category._id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="material">Material *</Label>
                  <Select value={formData.material} onValueChange={(value) => setFormData(prev => ({ ...prev, material: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select material" />
                    </SelectTrigger>
                    <SelectContent>
                      {materials.map((material) => (
                        <SelectItem key={material._id} value={material._id}>
                          {material.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="image">Main Image URL *</Label>
                <Input
                  id="image"
                  value={formData.image}
                  onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                  required
                />
              </div>

              <div>
                <div className="flex justify-between items-center">
                  <Label>Colors</Label>
                  <Button type="button" variant="outline" size="sm" onClick={useDefaultColors}>
                    Use Default Colors
                  </Button>
                </div>
                {formData.colors.map((color, index) => (
                  <div key={index} className="flex gap-2 mt-2">
                    <Input
                      value={color}
                      onChange={(e) => updateArrayField('colors', index, e.target.value)}
                      placeholder="Color name"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeArrayField('colors', index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => addArrayField('colors')} className="mt-2">
                  Add Color
                </Button>
              </div>

              <div>
                <div className="flex justify-between items-center">
                  <Label>Sizes</Label>
                  <Button type="button" variant="outline" size="sm" onClick={useDefaultSizes}>
                    Use Default Sizes
                  </Button>
                </div>
                {formData.sizes.map((size, index) => (
                  <div key={index} className="flex gap-2 mt-2">
                    <Input
                      value={size}
                      onChange={(e) => updateArrayField('sizes', index, e.target.value)}
                      placeholder="Size"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeArrayField('sizes', index)}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => addArrayField('sizes')} className="mt-2">
                  Add Size
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minOrder">Minimum Order *</Label>
                  <Input
                    id="minOrder"
                    type="number"
                    value={formData.minOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, minOrder: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="weight">Weight</Label>
                  <Input
                    id="weight"
                    value={formData.weight}
                    onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
                    placeholder="e.g., 180 GSM"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="leadTime">Lead Time</Label>
                  <Input
                    id="leadTime"
                    value={formData.leadTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, leadTime: e.target.value }))}
                    placeholder="e.g., 7-14 business days"
                  />
                </div>
                <div>
                  <Label htmlFor="origin">Origin</Label>
                  <Input
                    id="origin"
                    value={formData.origin}
                    onChange={(e) => setFormData(prev => ({ ...prev, origin: e.target.value }))}
                    placeholder="e.g., Made in India"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="care">Care Instructions</Label>
                <Input
                  id="care"
                  value={formData.care}
                  onChange={(e) => setFormData(prev => ({ ...prev, care: e.target.value }))}
                  placeholder="e.g., Machine wash cold, tumble dry low"
                />
              </div>

              <div>
                <Label htmlFor="certification">Certification</Label>
                <Input
                  id="certification"
                  value={formData.certification}
                  onChange={(e) => setFormData(prev => ({ ...prev, certification: e.target.value }))}
                  placeholder="e.g., ISO 9001, OEKO-TEX"
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
          <CardDescription>
            {products.length} products in your catalog
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Material</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Min Order</TableHead>
                <TableHead>Colors</TableHead>
                <TableHead>Sizes</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product._id}>
                  <TableCell>
                    <img
                      src={product.image || 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100&h=100&fit=crop&crop=center'}
                      alt={product.name}
                      className="w-12 h-12 object-cover rounded"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100&h=100&fit=crop&crop=center';
                      }}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.category?.name || product.category}</TableCell>
                  <TableCell>{product.material?.name || product.material}</TableCell>
                  <TableCell>${product.price}</TableCell>
                  <TableCell>{product.minOrder}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {product.colors?.slice(0, 3).map((color: string, index: number) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {color}
                        </Badge>
                      ))}
                      {product.colors?.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{product.colors.length - 3}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {product.sizes?.slice(0, 3).map((size: string, index: number) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {size}
                        </Badge>
                      ))}
                      {product.sizes?.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{product.sizes.length - 3}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.isActive ? 'default' : 'destructive'}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(product)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(product._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {products.length === 0 && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No products found. Add your first product to get started.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}