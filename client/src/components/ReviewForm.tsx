import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Star } from "lucide-react"
import { createReview } from "@/api/reviews"
import { useToast } from "@/hooks/useToast"

interface ReviewFormProps {
  productId: string
  orderId: string | null
  productName: string
  onReviewCreated: () => void
  onCancel: () => void
}

export function ReviewForm({ productId, orderId, productName, onReviewCreated, onCancel }: ReviewFormProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    rating: 0,
    title: "",
    comment: "",
    qualityRating: 0,
    deliveryRating: 0,
    communicationRating: 0
  })

  const handleStarClick = (field: string, rating: number) => {
    setFormData(prev => ({ ...prev, [field]: rating }))
  }

  const renderStars = (field: string, currentRating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 cursor-pointer transition-colors ${
              star <= currentRating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300 hover:text-yellow-300"
            }`}
            onClick={() => handleStarClick(field, star)}
          />
        ))}
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.rating === 0) {
      toast({
        title: "Rating Required",
        description: "Please provide an overall rating",
        variant: "destructive"
      })
      return
    }

    if (!formData.title.trim() || !formData.comment.trim()) {
      toast({
        title: "Missing Information",
        description: "Please provide both a title and comment",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    try {
      console.log('Submitting review:', { productId, orderId, ...formData })

      await createReview({
        productId,
        orderId: orderId || undefined, // Allow null/undefined orderId for general reviews
        rating: formData.rating,
        title: formData.title.trim(),
        comment: formData.comment.trim(),
        qualityRating: formData.qualityRating || formData.rating,
        deliveryRating: formData.deliveryRating || formData.rating,
        communicationRating: formData.communicationRating || formData.rating
      })

      toast({
        title: "Review Submitted",
        description: "Thank you for your review!"
      })

      onReviewCreated()
    } catch (error: any) {
      console.error('Error creating review:', error)
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Write a Review for {productName}</CardTitle>
        {!orderId && (
          <p className="text-sm text-muted-foreground">
            You can write a review even without purchasing this product. Your feedback helps other customers!
          </p>
        )}
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Overall Rating */}
          <div>
            <Label className="text-sm font-medium">Overall Rating *</Label>
            <div className="mt-2">
              {renderStars("rating", formData.rating)}
            </div>
          </div>

          {/* Title */}
          <div>
            <Label htmlFor="title" className="text-sm font-medium">Review Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Summarize your experience"
              className="mt-1"
            />
          </div>

          {/* Comment */}
          <div>
            <Label htmlFor="comment" className="text-sm font-medium">Your Review *</Label>
            <Textarea
              id="comment"
              value={formData.comment}
              onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
              placeholder="Share your thoughts about this product..."
              rows={4}
              className="mt-1"
            />
          </div>

          {/* Detailed Ratings - Only show if user has an order */}
          {orderId && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-sm font-medium">Product Quality</Label>
                <div className="mt-2">
                  {renderStars("qualityRating", formData.qualityRating)}
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Delivery Experience</Label>
                <div className="mt-2">
                  {renderStars("deliveryRating", formData.deliveryRating)}
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Communication</Label>
                <div className="mt-2">
                  {renderStars("communicationRating", formData.communicationRating)}
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit Review"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}