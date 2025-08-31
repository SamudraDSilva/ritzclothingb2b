import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Star, ThumbsUp, User, MessageCircle, Pin, Trash2, Reply } from "lucide-react"
import { getProductReviews, markReviewHelpful, addReplyToReview, pinReview, unpinReview, removeReview } from "@/api/reviews"
import { useAuth } from "@/contexts/AuthContext"
import { useToast } from "@/hooks/useToast"

interface Review {
  _id: string
  userId: {
    _id: string
    firstName: string
    lastName: string
  }
  rating: number
  title: string
  comment: string
  qualityRating: number
  deliveryRating: number
  communicationRating: number
  isHelpful: number
  helpfulUsers: string[]
  replies: Array<{
    _id: string
    userId: {
      _id: string
      firstName: string
      lastName: string
    }
    comment: string
    createdAt: string
  }>
  adminResponse: string
  adminResponseDate: string
  isPinned: boolean
  createdAt: string
  orderId?: {
    orderNumber: string
  }
}

interface ReviewListProps {
  productId: string
  refreshTrigger?: number
}

export function ReviewList({ productId, refreshTrigger = 0 }: ReviewListProps) {
  const { toast } = useToast()
  const { user, isAdmin } = useAuth()
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [totalReviews, setTotalReviews] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [sortBy, setSortBy] = useState('newest')
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({})
  const [showReplyForm, setShowReplyForm] = useState<{ [key: string]: boolean }>({})

  const loadReviews = async (page = 1, sort = sortBy) => {
    try {
      console.log('Loading reviews for product:', productId, 'page:', page, 'sort:', sort)
      setLoading(true)

      const response = await getProductReviews(productId, page, 10, sort)

      if (response.success) {
        setReviews(response.data.reviews)
        setTotalReviews(response.data.totalReviews)
        setCurrentPage(response.data.currentPage)
        setTotalPages(response.data.totalPages)
      }
    } catch (error: any) {
      console.error('Error loading reviews:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReviews(1, sortBy)
  }, [productId, refreshTrigger, sortBy])

  const handleMarkHelpful = async (reviewId: string) => {
    try {
      if (!user) {
        toast({
          title: "Login Required",
          description: "Please login to mark reviews as helpful",
          variant: "destructive"
        })
        return
      }

      console.log('Marking review as helpful:', reviewId)
      await markReviewHelpful(reviewId)

      // Update the review in the local state
      setReviews(prev => prev.map(review =>
        review._id === reviewId
          ? { 
              ...review, 
              isHelpful: review.isHelpful + 1,
              helpfulUsers: [...review.helpfulUsers, user._id]
            }
          : review
      ))

      toast({
        title: "Thank you!",
        description: "Your feedback has been recorded"
      })
    } catch (error: any) {
      console.error('Error marking review as helpful:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    }
  }

  const handleAddReply = async (reviewId: string) => {
    try {
      if (!user) {
        toast({
          title: "Login Required",
          description: "Please login to reply to reviews",
          variant: "destructive"
        })
        return
      }

      const comment = replyText[reviewId]?.trim()
      if (!comment) {
        toast({
          title: "Error",
          description: "Please enter a reply comment",
          variant: "destructive"
        })
        return
      }

      console.log('Adding reply to review:', reviewId)
      const response = await addReplyToReview(reviewId, comment)

      if (response.success) {
        // Update the review in the local state
        setReviews(prev => prev.map(review =>
          review._id === reviewId ? response.data.review : review
        ))

        // Clear reply form
        setReplyText(prev => ({ ...prev, [reviewId]: '' }))
        setShowReplyForm(prev => ({ ...prev, [reviewId]: false }))

        toast({
          title: "Success",
          description: "Reply added successfully"
        })
      }
    } catch (error: any) {
      console.error('Error adding reply:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    }
  }

  const handlePinReview = async (reviewId: string) => {
    try {
      console.log('Pinning review:', reviewId)
      const response = await pinReview(reviewId)

      if (response.success) {
        setReviews(prev => prev.map(review =>
          review._id === reviewId
            ? { ...review, isPinned: true }
            : review
        ))

        toast({
          title: "Success",
          description: "Review pinned successfully"
        })
      }
    } catch (error: any) {
      console.error('Error pinning review:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    }
  }

  const handleUnpinReview = async (reviewId: string) => {
    try {
      console.log('Unpinning review:', reviewId)
      const response = await unpinReview(reviewId)

      if (response.success) {
        setReviews(prev => prev.map(review =>
          review._id === reviewId
            ? { ...review, isPinned: false }
            : review
        ))

        toast({
          title: "Success",
          description: "Review unpinned successfully"
        })
      }
    } catch (error: any) {
      console.error('Error unpinning review:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    }
  }

  const handleRemoveReview = async (reviewId: string) => {
    try {
      console.log('Removing review:', reviewId)
      const response = await removeReview(reviewId)

      if (response.success) {
        setReviews(prev => prev.filter(review => review._id !== reviewId))

        toast({
          title: "Success",
          description: "Review removed successfully"
        })
      }
    } catch (error: any) {
      console.error('Error removing review:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    }
  }

  const handleSortChange = (newSort: string) => {
    console.log('Changing sort to:', newSort)
    setSortBy(newSort)
    setCurrentPage(1)
  }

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
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const isUserHelpfulVoted = (review: Review) => {
    return user && review.helpfulUsers.includes(user._id)
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-20 bg-gray-200 rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-12">
        <User className="h-12 w-12 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
        <p className="text-gray-500">Be the first to review this product!</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          Customer Reviews ({totalReviews})
        </h3>
        
        <Select value={sortBy} onValueChange={handleSortChange}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Sort reviews" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
            <SelectItem value="rating-high">Highest Rating</SelectItem>
            <SelectItem value="rating-low">Lowest Rating</SelectItem>
            <SelectItem value="helpful">Most Helpful</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {reviews.map((review) => (
          <Card key={review._id} className={review.isPinned ? "border-blue-200 bg-blue-50/30" : ""}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {review.isPinned && (
                      <Pin className="h-4 w-4 text-blue-600" />
                    )}
                    {renderStars(review.rating)}
                    {review.orderId && (
                      <Badge variant="secondary" className="text-xs">
                        Verified Purchase
                      </Badge>
                    )}
                    {review.isPinned && (
                      <Badge variant="outline" className="text-xs border-blue-200 text-blue-700">
                        Pinned
                      </Badge>
                    )}
                  </div>
                  <h4 className="font-medium">{review.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    By {review.userId.firstName} {review.userId.lastName} • {formatDate(review.createdAt)}
                  </p>
                </div>
                
                {/* Admin Actions */}
                {isAdmin && (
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
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveReview(review._id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-gray-700 mb-4">{review.comment}</p>

              {/* Detailed Ratings - Only show for verified purchases */}
              {review.orderId && (
                <div className="grid grid-cols-3 gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-1">Quality</p>
                    {renderStars(review.qualityRating)}
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-1">Delivery</p>
                    {renderStars(review.deliveryRating)}
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-1">Communication</p>
                    {renderStars(review.communicationRating)}
                  </div>
                </div>
              )}

              {/* Admin Response */}
              {review.adminResponse && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-200">
                  <p className="text-sm font-medium text-blue-900 mb-1">Response from Ritz Clothing</p>
                  <p className="text-sm text-blue-800">{review.adminResponse}</p>
                  <p className="text-xs text-blue-600 mt-2">
                    {formatDate(review.adminResponseDate)}
                  </p>
                </div>
              )}

              {/* Replies */}
              {review.replies && review.replies.length > 0 && (
                <div className="mt-4 space-y-3">
                  <h5 className="text-sm font-medium text-gray-900">Replies</h5>
                  {review.replies.map((reply) => (
                    <div key={reply._id} className="pl-4 border-l-2 border-gray-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Reply className="h-3 w-3 text-gray-400" />
                        <p className="text-sm font-medium">
                          {reply.userId.firstName} {reply.userId.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(reply.createdAt)}
                        </p>
                      </div>
                      <p className="text-sm text-gray-700 ml-5">{reply.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Form */}
              {showReplyForm[review._id] && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <Textarea
                    placeholder="Write your reply..."
                    value={replyText[review._id] || ''}
                    onChange={(e) => setReplyText(prev => ({ ...prev, [review._id]: e.target.value }))}
                    className="mb-3"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleAddReply(review._id)}
                    >
                      Post Reply
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowReplyForm(prev => ({ ...prev, [review._id]: false }))}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between mt-4 pt-3 border-t">
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMarkHelpful(review._id)}
                    disabled={!user || isUserHelpfulVoted(review)}
                    className={`text-muted-foreground hover:text-primary ${
                      isUserHelpfulVoted(review) ? 'text-blue-600' : ''
                    }`}
                  >
                    <ThumbsUp className={`h-4 w-4 mr-1 ${
                      isUserHelpfulVoted(review) ? 'fill-current' : ''
                    }`} />
                    Helpful ({review.isHelpful})
                  </Button>
                  
                  {user && !showReplyForm[review._id] && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowReplyForm(prev => ({ ...prev, [review._id]: true }))}
                      className="text-muted-foreground hover:text-primary"
                    >
                      <MessageCircle className="h-4 w-4 mr-1" />
                      Reply
                    </Button>
                  )}
                </div>
                
                {review.orderId && (
                  <p className="text-xs text-muted-foreground">
                    Order #{review.orderId.orderNumber}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadReviews(currentPage - 1)}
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
            onClick={() => loadReviews(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}