import { useState, useEffect } from "react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { createOrder } from "@/api/orders";
import { useToast } from "@/hooks/useToast";

interface OrderFormProps {
  productId: string;
  productName: string;
  productPrice: number;
  minOrder?: number;
  availableColors?: string[];
  availableSizes?: string[];
  initialColor?: string;
  initialSize?: string;
  initialQuantity?: number;
  onOrderCreated?: () => void;
  onCancel?: () => void;
}

export function OrderForm({
  productId,
  productName,
  productPrice,
  minOrder = 1,
  availableColors = [],
  availableSizes = [],
  initialColor = "",
  initialSize = "",
  initialQuantity = 1,
  onOrderCreated,
  onCancel,
}: OrderFormProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    quantity: Math.max(minOrder, initialQuantity),
    unitPrice: productPrice, // Read-only, set from product price
    customization: {
      color: initialColor,
      size: initialSize,
      logo: false,
      position: "",
    },
  });

  // Update form data when initial values change
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      quantity: Math.max(minOrder, initialQuantity),
      customization: {
        ...prev.customization,
        color: initialColor,
        size: initialSize,
      },
    }));
  }, [initialColor, initialSize, initialQuantity, minOrder]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate required fields
      if (availableColors.length > 0 && !formData.customization.color) {
        toast({
          title: "Color Required",
          description: "Please select a color",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      if (availableSizes.length > 0 && !formData.customization.size) {
        toast({
          title: "Size Required",
          description: "Please select a size",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      if (formData.quantity < minOrder) {
        toast({
          title: "Minimum Quantity Required",
          description: `Minimum order quantity is ${minOrder} units`,
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      if (formData.customization.logo && !formData.customization.position) {
        toast({
          title: "Logo Position Required",
          description: "Please select a logo position when adding custom logo",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      await createOrder({
        productId,
        quantity: formData.quantity,
        unitPrice: formData.unitPrice,
        customization: formData.customization,
      });

      toast({
        title: "Success",
        description: "Order created successfully!",
      });

      onOrderCreated?.();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = formData.quantity * formData.unitPrice;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Create Order - {productName}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="quantity">
                Quantity <span className="text-red-500">*</span>
              </Label>
              <Input
                id="quantity"
                type="number"
                min={minOrder}
                value={formData.quantity}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    quantity: Math.max(
                      minOrder,
                      parseInt(e.target.value) || minOrder
                    ),
                  }))
                }
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Minimum: {minOrder} units
              </p>
            </div>
            <div>
              <Label htmlFor="unitPrice">Unit Price (Rs.)</Label>
              <Input
                id="unitPrice"
                type="number"
                step="0.01"
                min="0"
                value={formData.unitPrice}
                readOnly
                className="bg-gray-50 cursor-not-allowed"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Price is fixed for this product
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Customization Options</h3>

            <div className="grid grid-cols-2 gap-4">
              {availableColors.length > 0 && (
                <div>
                  <Label htmlFor="color">
                    Color <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.customization.color}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        customization: { ...prev.customization, color: value },
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select color" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableColors.map((color) => (
                        <SelectItem key={color} value={color}>
                          {color}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {availableSizes.length > 0 && (
                <div>
                  <Label htmlFor="size">
                    Size <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.customization.size}
                    onValueChange={(value) =>
                      setFormData((prev) => ({
                        ...prev,
                        customization: { ...prev.customization, size: value },
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSizes.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="logo"
                checked={formData.customization.logo}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({
                    ...prev,
                    customization: {
                      ...prev.customization,
                      logo: !!checked,
                      position: !!checked ? prev.customization.position : "",
                    },
                  }))
                }
              />
              <Label htmlFor="logo">Add custom logo</Label>
            </div>

            {formData.customization.logo && (
              <div>
                <Label htmlFor="position">
                  Logo Position <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.customization.position}
                  onValueChange={(value) =>
                    setFormData((prev) => ({
                      ...prev,
                      customization: { ...prev.customization, position: value },
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select logo position" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chest-left">Chest Left</SelectItem>
                    <SelectItem value="chest-center">Chest Center</SelectItem>
                    <SelectItem value="chest-right">Chest Right</SelectItem>
                    <SelectItem value="back-center">Back Center</SelectItem>
                    <SelectItem value="sleeve">Sleeve</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="border-t pt-4">
            <div className="flex justify-between items-center text-lg font-semibold">
              <span>Total Amount:</span>
              <span className="text-blue-600">
                Rs. {totalAmount.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex gap-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Creating Order..." : "Create Order"}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
