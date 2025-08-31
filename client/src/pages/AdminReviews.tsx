import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useToast } from '@/hooks/useToast';
import {
  Star,
  Pin,
  Trash2,
  MessageSquare,
  Eye,
  Filter,
  Search,
  MoreHorizontal,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Package
} from 'lucide-react';
import {
  getAdminReviewsByProducts,
  getAdminReviewStats,
  bulkUpdateReviews
} from '@/api/admin';
import {
  pinReview,
  unpinReview,
  removeReview,
  addAdminResponse
} from '@/api/reviews';

interface Review {
  _id: string;
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  orderId?: {
    _id: string;
    orderNumber: string;
  };
  rating: number;
  title: string;
  comment: string;
  isHelpful: number;
  isPinned: boolean;
  adminResponse: string;
  adminResponseDate: string;
  createdAt: string;
}

interface ProductReview {
  _id: string;
  product: {
    _id: string;
    name: string;
    image: string;
  };
  reviews: Review[];
  totalReviews: number;
  averageRating: number;
  pinnedCount: number;
  withoutResponseCount: number;
}

export function AdminReviews() {
  const { toast } = useToast();
  const [productReviews, setProductReviews] = useState<ProductReview[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedReviews, setSelectedReviews] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    status: 'all',
    rating: 'all',
    search: '',
    dateFrom: '',
    dateTo: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [showResponseDialog, setShowResponseDialog] = useState(false);
  const [expandedProducts, setExpandedProducts] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchReviewsByProducts();
    fetchStats();
  }, [currentPage, filters]);

  const fetchReviewsByProducts = async () => {
    try {
      setLoading(true);
      console.log('AdminReviews: Fetching reviews by products with filters:', filters);

      const response = await getAdminReviewsByProducts({
        page: currentPage,
        limit: 10,
        ...filters
      });

      if (response.success) {
        setProductReviews(response.data.productReviews);
        setTotalPages(response.data.totalPages);
        console.log('AdminReviews: Loaded reviews for', response.data.productReviews.length, 'products');
      }
    } catch (error: any) {
      console.error('AdminReviews: Error fetching reviews by products:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      console.log('AdminReviews: Fetching review statistics');
      const response = await getAdminReviewStats();

      if (response.success) {
        setStats(response.data.stats);
        console.log('AdminReviews: Loaded review stats:', response.data.stats);
      }
    } catch (error: any) {
      console.error('AdminReviews: Error fetching stats:', error);
    }
  };

  const toggleProductExpansion = (productId: string) => {
    const newExpanded = new Set(expandedProducts);
    if (newExpanded.has(productId)) {
      newExpanded.delete(productId);
    } else {
      newExpanded.add(productId);
    }
    setExpandedProducts(newExpanded);
  };

  const handlePinReview = async (reviewId: string) => {
    try {
      console.log('AdminReviews: Pinning review:', reviewId);
      await pinReview(reviewId);

      setProductReviews(prev => prev.map(productReview => ({
        ...productReview,
        reviews: productReview.reviews.map(review =>
          review._id === reviewId ? { ...review, isPinned: true } : review
        )
      })));

      toast({
        title: "Success",
        description: "Review pinned successfully"
      });
    } catch (error: any) {
      console.error('AdminReviews: Error pinning review:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleUnpinReview = async (reviewId: string) => {
    try {
      console.log('AdminReviews: Unpinning review:', reviewId);
      await unpinReview(reviewId);

      setProductReviews(prev => prev.map(productReview => ({
        ...productReview,
        reviews: productReview.reviews.map(review =>
          review._id === reviewId ? { ...review, isPinned: false } : review
        )
      })));

      toast({
        title: "Success",
        description: "Review unpinned successfully"
      });
    } catch (error: any) {
      console.error('AdminReviews: Error unpinning review:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleRemoveReview = async (reviewId: string) => {
    try {
      console.log('AdminReviews: Removing review:', reviewId);
      await removeReview(reviewId);

      setProductReviews(prev => prev.map(productReview => ({
        ...productReview,
        reviews: productReview.reviews.filter(review => review._id !== reviewId)
      })).filter(productReview => productReview.reviews.length > 0));

      toast({
        title: "Success",
        description: "Review removed successfully"
      });
    } catch (error: any) {
      console.error('AdminReviews: Error removing review:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleAddAdminResponse = async () => {
    if (!selectedReview || !adminResponse.trim()) {
      toast({
        title: "Error",
        description: "Please enter a response",
        variant: "destructive"
      });
      return;
    }

    try {
      console.log('AdminReviews: Adding admin response to review:', selectedReview._id);
      await addAdminResponse(selectedReview._id, adminResponse.trim());

      setProductReviews(prev => prev.map(productReview => ({
        ...productReview,
        reviews: productReview.reviews.map(review =>
          review._id === selectedReview._id
            ? { ...review, adminResponse: adminResponse.trim(), adminResponseDate: new Date().toISOString() }
            : review
        )
      })));

      setShowResponseDialog(false);
      setAdminResponse('');
      setSelectedReview(null);

      toast({
        title: "Success",
        description: "Admin response added successfully"
      });
    } catch (error: any) {
      console.error('AdminReviews: Error adding admin response:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedReviews.length === 0) {
      toast({
        title: "Error",
        description: "Please select reviews to perform bulk action",
        variant: "destructive"
      });
      return;
    }

    try {
      console.log('AdminReviews: Performing bulk action:', action, 'on reviews:', selectedReviews);
      await bulkUpdateReviews(selectedReviews, action);

      await fetchReviewsByProducts();
      setSelectedReviews([]);

      toast({
        title: "Success",
        description: `Bulk ${action} completed successfully`
      });
    } catch (error: any) {
      console.error('AdminReviews: Error performing bulk action:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleSelectReview = (reviewId: string) => {
    setSelectedReviews(prev =>
      prev.includes(reviewId)
        ? prev.filter(id => id !== reviewId)
        : [...prev, reviewId]
    );
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading && productReviews.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
          <p className="mt-4 text-muted-foreground">Loading reviews...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Review Management</h1>
          <p className="text-muted-foreground">Manage customer reviews organized by products</p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalReviews || 0}</div>
              <p className="text-xs text-muted-foreground">
                +{stats.newReviewsThisMonth || 0} this month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.averageRating || 0}</div>
              <p className="text-xs text-muted-foreground">
                Across all products
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pinned Reviews</CardTitle>
              <Pin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pinnedReviews || 0}</div>
              <p className="text-xs text-muted-foreground">
                Featured reviews
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Response</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingResponse || 0}</div>
              <p className="text-xs text-muted-foreground">
                Need admin response
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products/reviews..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-10"
              />
            </div>

            <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Reviews</SelectItem>
                <SelectItem value="pinned">Pinned</SelectItem>
                <SelectItem value="unpinned">Unpinned</SelectItem>
                <SelectItem value="with-response">With Admin Response</SelectItem>
                <SelectItem value="without-response">Without Response</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.rating} onValueChange={(value) => setFilters(prev => ({ ...prev, rating: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="Rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ratings</SelectItem>
                <SelectItem value="5">5 Stars</SelectItem>
                <SelectItem value="4">4 Stars</SelectItem>
                <SelectItem value="3">3 Stars</SelectItem>
                <SelectItem value="2">2 Stars</SelectItem>
                <SelectItem value="1">1 Star</SelectItem>
              </SelectContent>
            </Select>

            <Input
              type="date"
              placeholder="From Date"
              value={filters.dateFrom}
              onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
            />

            <Input
              type="date"
              placeholder="To Date"
              value={filters.dateTo}
              onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedReviews.length > 0 && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                {selectedReviews.length} review(s) selected
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction('pin')}
                >
                  <Pin className="h-4 w-4 mr-1" />
                  Pin Selected
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction('unpin')}
                >
                  <Pin className="h-4 w-4 mr-1" />
                  Unpin Selected
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleBulkAction('remove')}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Remove Selected
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Product Reviews List */}
      <div className="space-y-4">
        {productReviews.map((productReview) => (
          <Card key={productReview._id}>
            <Collapsible
              open={expandedProducts.has(productReview._id)}
              onOpenChange={() => toggleProductExpansion(productReview._id)}
            >
              <CollapsibleTrigger asChild>
                <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {expandedProducts.has(productReview._id) ? (
                        <ChevronDown className="h-5 w-5" />
                      ) : (
                        <ChevronRight className="h-5 w-5" />
                      )}
                      <Package className="h-6 w-6 text-blue-600" />
                      <div>
                        <CardTitle className="text-lg">{productReview.product.name}</CardTitle>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{productReview.totalReviews} reviews</span>
                          <div className="flex items-center gap-1">
                            {renderStars(Math.round(productReview.averageRating))}
                            <span>({productReview.averageRating.toFixed(1)})</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {productReview.pinnedCount > 0 && (
                        <Badge variant="outline" className="border-blue-200 text-blue-700">
                          {productReview.pinnedCount} Pinned
                        </Badge>
                      )}
                      {productReview.withoutResponseCount > 0 && (
                        <Badge variant="outline" className="border-orange-200 text-orange-700">
                          {productReview.withoutResponseCount} Need Response
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
              </CollapsibleTrigger>

              <CollapsibleContent>
                <CardContent className="pt-0">
                  <div className="space-y-4">
                    {productReview.reviews.map((review) => (
                      <div
                        key={review._id}
                        className={`border rounded-lg p-4 ${
                          review.isPinned ? 'border-blue-200 bg-blue-50/30' : ''
                        } ${
                          selectedReviews.includes(review._id) ? 'ring-2 ring-blue-500' : ''
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={selectedReviews.includes(review._id)}
                              onChange={() => handleSelectReview(review._id)}
                              className="mt-1"
                            />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                {review.isPinned && <Pin className="h-4 w-4 text-blue-600" />}
                                {renderStars(review.rating)}
                                {review.orderId && (
                                  <Badge variant="secondary" className="text-xs">
                                    Verified Purchase
                                  </Badge>
                                )}
                              </div>
                              <h4 className="font-medium">{review.title}</h4>
                              <p className="text-sm text-muted-foreground mb-2">
                                By {review.userId.firstName} {review.userId.lastName} • {formatDate(review.createdAt)}
                              </p>
                              <p className="text-sm text-gray-700 mb-2">{review.comment}</p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span>Helpful: {review.isHelpful}</span>
                                {review.orderId && <span>Order: #{review.orderId.orderNumber}</span>}
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            {review.isPinned ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleUnpinReview(review._id)}
                                className="text-blue-600 hover:text-blue-700"
                              >
                                <Pin className="h-4 w-4" />
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handlePinReview(review._id)}
                                className="text-gray-600 hover:text-blue-600"
                              >
                                <Pin className="h-4 w-4" />
                              </Button>
                            )}

                            <Dialog open={showResponseDialog && selectedReview?._id === review._id} onOpenChange={setShowResponseDialog}>
                              <DialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedReview(review);
                                    setAdminResponse(review.adminResponse || '');
                                  }}
                                  className="text-gray-600 hover:text-green-600"
                                >
                                  <MessageSquare className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Admin Response</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div className="p-3 bg-gray-50 rounded-lg">
                                    <p className="text-sm font-medium mb-1">Customer Review:</p>
                                    <p className="text-sm">{review.comment}</p>
                                  </div>
                                  <Textarea
                                    placeholder="Write your admin response..."
                                    value={adminResponse}
                                    onChange={(e) => setAdminResponse(e.target.value)}
                                    rows={4}
                                  />
                                  <div className="flex gap-2">
                                    <Button onClick={handleAddAdminResponse}>
                                      {review.adminResponse ? 'Update Response' : 'Add Response'}
                                    </Button>
                                    <Button variant="outline" onClick={() => setShowResponseDialog(false)}>
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveReview(review._id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        {/* Admin Response Display */}
                        {review.adminResponse && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-200">
                            <p className="text-sm font-medium text-blue-900 mb-1">Admin Response</p>
                            <p className="text-sm text-blue-800">{review.adminResponse}</p>
                            <p className="text-xs text-blue-600 mt-2">
                              {formatDate(review.adminResponseDate)}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </CollapsibleContent>
            </Collapsible>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="flex items-center px-3 text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}