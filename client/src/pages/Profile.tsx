import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Building,
  Mail,
  Phone,
  MapPin,
  Edit,
  Save,
  X,
  Star,
  Award,
  TrendingUp,
  FileText,
  Eye,
  Calendar,
  Package,
} from "lucide-react";
import {
  getUserProfile,
  updateUserProfile,
  getCompanyStats,
} from "@/api/profile";
import { getQuotes, getQuoteById } from "@/api/quotes";
import { useToast } from "@/hooks/useToast";

export function Profile() {
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quotesLoading, setQuotesLoading] = useState(false);
  const [quoteDetailsLoading, setQuoteDetailsLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        console.log("Loading profile data...");
        const [profileResponse, statsResponse] = await Promise.all([
          getUserProfile(),
          getCompanyStats(),
        ]);
        setProfile(profileResponse.profile);
        setStats(statsResponse.stats);
        setFormData(profileResponse.profile);
      } catch (error: any) {
        console.error("Error loading profile:", error);
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, [toast]);

  const loadQuotes = async () => {
    try {
      setQuotesLoading(true);
      console.log("Loading quotes...");
      const quotesData = await getQuotes();
      setQuotes(quotesData.quotes);
    } catch (error: any) {
      console.error("Error loading quotes:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setQuotesLoading(false);
    }
  };

  const loadQuoteDetails = async (quoteId: string) => {
    try {
      setQuoteDetailsLoading(true);
      console.log("Loading quote details for:", quoteId);
      const quoteData = await getQuoteById(quoteId);
      setSelectedQuote(quoteData.quote);
    } catch (error: any) {
      console.error("Error loading quote details:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setQuoteDetailsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      console.log("Updating profile...");
      const response = await updateUserProfile(formData);
      setProfile(response.profile);
      setEditing(false);
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    } catch (error: any) {
      console.error("Error updating profile:", error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleCancel = () => {
    setFormData(profile);
    setEditing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "approved":
        return "bg-green-100 text-green-700";
      case "rejected":
        return "bg-red-100 text-red-700";
      case "expired":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-gray-200 rounded mb-4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Profile</h1>
          <p className="text-muted-foreground">
            Manage your account and company information
          </p>
        </div>
        <div className="flex items-center gap-2">
          {editing ? (
            <>
              <Button onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
            </>
          ) : (
            <Button onClick={() => setEditing(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Profile
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="company">Company</TabsTrigger>
          {/* <TabsTrigger value="quotes">Quotes</TabsTrigger> */}
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Personal Information */}
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={formData.phone || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <Input
                    id="position"
                    value={formData.position || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, position: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Account Status */}
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Account Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Account Type</span>
                  <Badge className="bg-blue-100 text-blue-700">
                    {profile?.accountType || "Business"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Member Since</span>
                  <span className="text-sm text-muted-foreground">
                    {profile?.createdAt
                      ? new Date(profile.createdAt).toLocaleDateString()
                      : "N/A"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Verification Status
                  </span>
                  <Badge className="bg-green-100 text-green-700">
                    {profile?.verified ? "Verified" : "Pending"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Customer Rating</span>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">
                      {profile?.rating || "0.0"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="company" className="mt-6">
          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Company Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={formData.companyName || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, companyName: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="businessType">Business Type</Label>
                  <Input
                    id="businessType"
                    value={formData.businessType || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, businessType: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    value={formData.website || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, website: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxId">Tax ID</Label>
                  <Input
                    id="taxId"
                    value={formData.taxId || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, taxId: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  disabled={!editing}
                  rows={3}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    value={formData.city || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State</Label>
                  <Input
                    id="state"
                    value={formData.state || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, state: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zipCode">ZIP Code</Label>
                  <Input
                    id="zipCode"
                    value={formData.zipCode || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, zipCode: e.target.value })
                    }
                    disabled={!editing}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quotes" className="mt-6">
          <div className="space-y-6">
            {/* Quotes Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Quote History</h2>
                <p className="text-muted-foreground">
                  View and manage your quote requests
                </p>
              </div>
              <Button onClick={loadQuotes} disabled={quotesLoading}>
                <FileText className="mr-2 h-4 w-4" />
                {quotesLoading ? "Loading..." : "Refresh Quotes"}
              </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Quotes List */}
              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Your Quotes</CardTitle>
                </CardHeader>
                <CardContent>
                  {quotesLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-20 bg-gray-200 rounded"></div>
                        </div>
                      ))}
                    </div>
                  ) : quotes.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="mx-auto h-12 w-12 text-gray-400" />
                      <p className="mt-2 text-sm text-muted-foreground">
                        No quotes found
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Submit a quote request from the products page
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                      {quotes.map((quote) => (
                        <div
                          key={quote._id}
                          className={`p-4 rounded-lg border cursor-pointer transition-colors hover:bg-gray-50 ${
                            selectedQuote?._id === quote._id
                              ? "bg-blue-50 border-blue-200"
                              : "bg-white"
                          }`}
                          onClick={() => loadQuoteDetails(quote._id)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-medium text-sm">
                                  {quote.quoteNumber}
                                </h4>
                                <Badge className={getStatusColor(quote.status)}>
                                  {quote.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-1">
                                {quote.productName}
                              </p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Package className="h-3 w-3" />
                                  {quote.quantity} pcs
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {new Date(
                                    quote.createdAt
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium text-sm">
                                Rs. {quote.totalAmount}
                              </p>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2"
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Quote Details */}
              <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle>Quote Details</CardTitle>
                </CardHeader>
                <CardContent>
                  {quoteDetailsLoading ? (
                    <div className="animate-pulse space-y-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-20 bg-gray-200 rounded"></div>
                    </div>
                  ) : selectedQuote ? (
                    <div className="space-y-6">
                      {/* Quote Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">
                            {selectedQuote.quoteNumber}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Created:{" "}
                            {new Date(
                              selectedQuote.createdAt
                            ).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge className={getStatusColor(selectedQuote.status)}>
                          {selectedQuote.status}
                        </Badge>
                      </div>

                      {/* Product Info */}
                      <div className="space-y-2">
                        <h4 className="font-medium">Product Information</h4>
                        <div className="bg-white/50 p-3 rounded-lg">
                          <p className="font-medium">
                            {selectedQuote.product.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {selectedQuote.product.description}
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-sm">
                            <span>
                              Category: {selectedQuote.product.category}
                            </span>
                            <span>
                              Material: {selectedQuote.product.material}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Quote Details */}
                      <div className="space-y-2">
                        <h4 className="font-medium">Quote Details</h4>
                        <div className="bg-white/50 p-3 rounded-lg space-y-2">
                          <div className="flex justify-between">
                            <span>Quantity:</span>
                            <span>{selectedQuote.quantity} pieces</span>
                          </div>
                          {selectedQuote.color && (
                            <div className="flex justify-between">
                              <span>Color:</span>
                              <span>{selectedQuote.color}</span>
                            </div>
                          )}
                          {selectedQuote.size && (
                            <div className="flex justify-between">
                              <span>Size:</span>
                              <span>{selectedQuote.size}</span>
                            </div>
                          )}
                          {selectedQuote.hasLogo && (
                            <>
                              <div className="flex justify-between">
                                <span>Logo Position:</span>
                                <span>{selectedQuote.logoPosition}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Logo Size:</span>
                                <span>{selectedQuote.logoSize}cm</span>
                              </div>
                            </>
                          )}
                          <div className="flex justify-between">
                            <span>Unit Price:</span>
                            <span>Rs.{selectedQuote.unitPrice}</span>
                          </div>
                          <div className="flex justify-between font-medium border-t pt-2">
                            <span>Total Amount:</span>
                            <span>Rs. {selectedQuote.totalAmount}</span>
                          </div>
                        </div>
                      </div>

                      {/* Custom Requirements */}
                      {selectedQuote.customRequirements && (
                        <div className="space-y-2">
                          <h4 className="font-medium">Custom Requirements</h4>
                          <div className="bg-white/50 p-3 rounded-lg">
                            <p className="text-sm">
                              {selectedQuote.customRequirements}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Notes */}
                      {selectedQuote.notes && (
                        <div className="space-y-2">
                          <h4 className="font-medium">Notes</h4>
                          <div className="bg-white/50 p-3 rounded-lg">
                            <p className="text-sm">{selectedQuote.notes}</p>
                          </div>
                        </div>
                      )}

                      {/* Valid Until */}
                      <div className="space-y-2">
                        <h4 className="font-medium">Validity</h4>
                        <div className="bg-white/50 p-3 rounded-lg">
                          <p className="text-sm">
                            Valid until:{" "}
                            {new Date(
                              selectedQuote.validUntil
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FileText className="mx-auto h-12 w-12 text-gray-400" />
                      <p className="mt-2 text-sm text-muted-foreground">
                        Select a quote to view details
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="stats" className="mt-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Total Orders
                    </p>
                    <p className="text-3xl font-bold text-blue-600">
                      {stats?.totalOrders || 0}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Total Spent
                    </p>
                    <p className="text-3xl font-bold text-green-600">
                      Rs.{stats?.totalSpent || 0}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                    <Award className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Avg Rating
                    </p>
                    <p className="text-3xl font-bold text-yellow-600">
                      {stats?.avgRating || 0}
                    </p>
                  </div>
                  <div className="h-12 w-12 rounded-full bg-yellow-100 flex items-center justify-center">
                    <Star className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-white/60 backdrop-blur-sm border-0 shadow-lg mt-6">
            <CardHeader>
              <CardTitle>Order History Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-white/50">
                  <div>
                    <p className="font-medium">This Month</p>
                    <p className="text-sm text-muted-foreground">
                      Orders placed in current month
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">
                      {stats?.thisMonth || 0}
                    </p>
                    <p className="text-sm text-green-600">New account</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-white/50">
                  <div>
                    <p className="font-medium">This Year</p>
                    <p className="text-sm text-muted-foreground">
                      Total orders this year
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{stats?.thisYear || 0}</p>
                    <p className="text-sm text-green-600">Getting started</p>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 rounded-lg bg-white/50">
                  <div>
                    <p className="font-medium">Favorite Category</p>
                    <p className="text-sm text-muted-foreground">
                      Most ordered product type
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">
                      {stats?.favoriteCategory || "N/A"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {stats?.favoriteCategoryCount || 0} orders
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
