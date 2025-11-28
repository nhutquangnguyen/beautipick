'use client'

import { useState } from 'react'
import { Review } from '@/types/database'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Star, ChevronDown, ChevronUp } from 'lucide-react'

interface SalonReviewsProps {
  reviews: Review[]
  totalCount: number
  averageRating: number
}

const INITIAL_REVIEWS_COUNT = 3

export function SalonReviews({ reviews, totalCount, averageRating }: SalonReviewsProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const displayedReviews = isExpanded ? reviews : reviews.slice(0, INITIAL_REVIEWS_COUNT)
  const hasMoreReviews = reviews.length > INITIAL_REVIEWS_COUNT

  return (
    <div className="space-y-4">
      {/* Reviews List */}
      {reviews.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">
          No reviews available.
        </p>
      ) : (
        <div className="space-y-4">
          {displayedReviews.map((review) => (
            <Card key={review.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={review.user_avatar || undefined} alt={review.user_name} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {getInitials(review.user_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{review.user_name}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= review.rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {review.review_time_text || ''}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="mt-3 text-muted-foreground">{review.comment}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Expand/Collapse Button */}
          {hasMoreReviews && (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? (
                <>
                  Show less
                  <ChevronUp className="ml-2 h-4 w-4" />
                </>
              ) : (
                <>
                  Show all {reviews.length} reviews
                  <ChevronDown className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
