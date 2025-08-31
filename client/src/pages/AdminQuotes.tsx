import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/useToast';
import { getAdminQuotes, getAdminQuoteDetails, updateAdminQuoteStatus } from '@/api/admin';
import {
  FileText,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  User,
  Package,
  Calendar,
  DollarSign
} from 'lucide-react';

export function AdminQuotes() {
  const [quotes, setQuotes] = useState([]);
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [quoteDetails, setQuoteDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalQuotes, setTotalQuotes] = useState(0);
  const [updateStatus, setUpdateStatus] = useState('');
  const [updateNotes, setUpdateNotes] = useState('');
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();

  const ITEMS_PER_PAGE = 50;

  useEffect(() => {
    fetchQuotes();
  }, [currentPage, statusFilter]);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      const response = await getAdminQuotes(statusFilter, currentPage, ITEMS_PER_PAGE);

      if (response.success) {
        setQuotes(response.data.quotes);
        setTotalQuotes(response.data.totalQuotes);
        setTotalPages(response.data.totalPages);
      }
    } catch (error: any) {
      console.error('Error fetching quotes:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch quotes",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchQuoteDetails = async (quoteId: string) => {
    try {
      setDetailsLoading(true);
      const response = await getAdminQuoteDetails(quoteId);

      if (response.success) {
        setQuoteDetails(response.data.quote);
      }
    } catch (error: any) {
      console.error('Error fetching quote details:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch quote details",
        variant: "destructive",
      });
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleViewQuote = (quote: any) => {
    setSelectedQuote(quote);
    fetchQuoteDetails(quote._id);
  };

  const handleStatusUpdate = async () => {
    if (!selectedQuote || !updateStatus) return;

    try {
      setUpdating(true);
      const response = await updateAdminQuoteStatus(selectedQuote._id, updateStatus, updateNotes);

      if (response.success) {
        toast({
          title: "Success",
          description: "Quote status updated successfully",
        });

        // Refresh quotes list and details
        await fetchQuotes();
        if (quoteDetails) {
          await fetchQuoteDetails(selectedQuote._id);
        }

        setUpdateStatus('');
        setUpdateNotes('');
      }
    } catch (error: any) {
      console.error('Error updating quote status:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update quote status",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'approved':
        return <CheckCircle className="h-4 w-4" />;
      case 'rejected':
        return <XCircle className="h-4 w-4" />;
      case 'expired':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-6 w-6" />
          <h1 className="text-2xl font-bold">Quote Management</h1>
        </div>
        <div className="flex items-center gap-2">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Quote Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Quotes</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalQuotes}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {quotes.filter(q => q.status === 'pending').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {quotes.filter(q => q.status === 'approved').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(quotes.reduce((sum, quote) => sum + (quote.totalAmount || 0), 0))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quotes Table */}
      <Card>
        <CardHeader>
          <CardTitle>Quotes</CardTitle>
          <CardDescription>
            Manage and respond to customer quote requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Quote #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Product</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotes.map((quote) => (
                    <TableRow key={quote._id}>
                      <TableCell>
                        <div className="font-medium">{quote.quoteNumber}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <div className="font-medium">
                              {quote.userId?.firstName} {quote.userId?.lastName}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {quote.userId?.companyName}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-muted-foreground" />
                          <span>{quote.productId?.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{quote.quantity}</Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">
                          {formatCurrency(quote.totalAmount || 0)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(quote.status)}>
                          <div className="flex items-center gap-1">
                            {getStatusIcon(quote.status)}
                            <span className="capitalize">{quote.status}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>{formatDate(quote.createdAt)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewQuote(quote)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh]">
                            <DialogHeader>
                              <DialogTitle>Quote Details</DialogTitle>
                              <DialogDescription>
                                Quote #{selectedQuote?.quoteNumber} - {selectedQuote?.userId?.firstName} {selectedQuote?.userId?.lastName}
                              </DialogDescription>
                            </DialogHeader>
                            <ScrollArea className="max-h-[60vh]">
                              {detailsLoading ? (
                                <div className="flex items-center justify-center h-32">
                                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                </div>
                              ) : quoteDetails ? (
                                <div className="space-y-6">
                                  {/* Quote Info */}
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <h3 className="font-semibold mb-2">Quote Information</h3>
                                      <div className="space-y-2 text-sm">
                                        <p><strong>Quote Number:</strong> {quoteDetails.quoteNumber}</p>
                                        <p><strong>Status:</strong> 
                                          <Badge className={`ml-2 ${getStatusColor(quoteDetails.status)}`}>
                                            {quoteDetails.status}
                                          </Badge>
                                        </p>
                                        <p><strong>Created:</strong> {formatDate(quoteDetails.createdAt)}</p>
                                        <p><strong>Quantity:</strong> {quoteDetails.quantity}</p>
                                        <p><strong>Total Amount:</strong> {formatCurrency(quoteDetails.totalAmount || 0)}</p>
                                      </div>
                                    </div>
                                    <div>
                                      <h3 className="font-semibold mb-2">Customer Information</h3>
                                      <div className="space-y-2 text-sm">
                                        <p><strong>Name:</strong> {quoteDetails.userId?.firstName} {quoteDetails.userId?.lastName}</p>
                                        <p><strong>Email:</strong> {quoteDetails.userId?.email}</p>
                                        <p><strong>Company:</strong> {quoteDetails.userId?.companyName}</p>
                                        <p><strong>Business Type:</strong> {quoteDetails.userId?.businessType}</p>
                                      </div>
                                    </div>
                                  </div>

                                  <Separator />

                                  {/* Product Info */}
                                  <div>
                                    <h3 className="font-semibold mb-2">Product Information</h3>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                      <div>
                                        <p><strong>Product:</strong> {quoteDetails.productId?.name}</p>
                                        <p><strong>Description:</strong> {quoteDetails.productId?.description}</p>
                                        <p><strong>Category:</strong> {quoteDetails.productId?.category?.name}</p>
                                      </div>
                                      <div>
                                        <p><strong>Material:</strong> {quoteDetails.productId?.material?.name}</p>
                                        <p><strong>Unit Price:</strong> {formatCurrency(quoteDetails.unitPrice || 0)}</p>
                                        <p><strong>Min Order:</strong> {quoteDetails.productId?.minOrder}</p>
                                      </div>
                                    </div>
                                  </div>

                                  {quoteDetails.customization && (
                                    <>
                                      <Separator />
                                      <div>
                                        <h3 className="font-semibold mb-2">Customization Details</h3>
                                        <div className="text-sm space-y-1">
                                          {quoteDetails.customization.logoUrl && (
                                            <p><strong>Logo:</strong> Provided</p>
                                          )}
                                          {quoteDetails.customization.colors && (
                                            <p><strong>Colors:</strong> {quoteDetails.customization.colors.join(', ')}</p>
                                          )}
                                          {quoteDetails.customization.sizes && (
                                            <p><strong>Sizes:</strong> {Object.entries(quoteDetails.customization.sizes).map(([size, qty]) => `${size}: ${qty}`).join(', ')}</p>
                                          )}
                                        </div>
                                      </div>
                                    </>
                                  )}

                                  {quoteDetails.requirements && (
                                    <>
                                      <Separator />
                                      <div>
                                        <h3 className="font-semibold mb-2">Special Requirements</h3>
                                        <p className="text-sm">{quoteDetails.requirements}</p>
                                      </div>
                                    </>
                                  )}

                                  <Separator />

                                  {/* Status Update */}
                                  <div>
                                    <h3 className="font-semibold mb-2">Update Quote Status</h3>
                                    <div className="space-y-4">
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-sm font-medium">New Status</label>
                                          <Select value={updateStatus} onValueChange={setUpdateStatus}>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="pending">Pending</SelectItem>
                                              <SelectItem value="approved">Approved</SelectItem>
                                              <SelectItem value="rejected">Rejected</SelectItem>
                                              <SelectItem value="expired">Expired</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium">Notes (Optional)</label>
                                        <Textarea
                                          value={updateNotes}
                                          onChange={(e) => setUpdateNotes(e.target.value)}
                                          placeholder="Add any notes about this status update..."
                                          rows={3}
                                        />
                                      </div>
                                      <Button
                                        onClick={handleStatusUpdate}
                                        disabled={!updateStatus || updating}
                                        className="w-full"
                                      >
                                        {updating ? 'Updating...' : 'Update Status'}
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ) : (
                                <div className="text-center py-8">
                                  <p className="text-muted-foreground">No details available</p>
                                </div>
                              )}
                            </ScrollArea>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, totalQuotes)} of {totalQuotes} quotes
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <span className="text-sm">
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
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}