import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Star, Pencil, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { format } from 'date-fns'
import { getMyRatings } from '@/services/api/ratingApi'
import type { TutorRatingDTO } from '@/models/rating'
import RatingDialog from '@/components/ratingDialog'
import { useTranslation } from 'react-i18next'

const MyRatings: React.FC = () => {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [ratings, setRatings] = useState<TutorRatingDTO[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [selectedRating, setSelectedRating] = useState<TutorRatingDTO | null>(
    null
  )
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false)

  const fetchMyRatings = async (): Promise<void> => {
    try {
      setLoading(true)
      const data = await getMyRatings()
      setRatings(data)
    } catch (error) {
      console.error('Error fetching my ratings:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMyRatings()
  }, [])

  const handleEditRating = (rating: TutorRatingDTO): void => {
    setSelectedRating(rating)
    setIsDialogOpen(true)
  }

  const handleDialogClose = (): void => {
    setIsDialogOpen(false)
    setSelectedRating(null)
  }

  const handleSuccess = (): void => {
    fetchMyRatings()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-10 w-64 mb-8" />
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-40 w-full" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {t('booking.rating.myRatings.title')}
          </h1>
          <p className="text-gray-600">
            {t('booking.rating.myRatings.subtitle')}
          </p>
        </div>

        {/* Ratings List */}
        {ratings.length === 0 ? (
          <Card className="border-0 shadow-sm">
            <CardContent className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Star className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {t('booking.rating.myRatings.noRatingsTitle')}
              </h3>
              <p className="text-gray-600 max-w-md mb-6">
                {t('booking.rating.myRatings.noRatingsDesc')}
              </p>
              <Button
                onClick={() => navigate('/class/my-classes')}
                className="bg-teal-500 hover:bg-teal-600 text-white"
              >
                {t('booking.rating.myRatings.viewMyClasses')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {ratings.map(rating => (
              <Card
                key={rating.ratingId}
                className="border-0 shadow-sm hover:shadow-md transition-shadow"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Tutor Info */}
                    <div className="flex items-start gap-4 flex-1">
                      <Avatar
                        className="h-16 w-16 cursor-pointer"
                        onClick={() =>
                          navigate(`/tutor/${rating.tutorId}/details`)
                        }
                      >
                        <AvatarImage
                          src={rating.tutorAvatar}
                          alt={rating.tutorName}
                        />
                        <AvatarFallback className="bg-teal-100 text-teal-700">
                          <User className="h-8 w-8" />
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1 min-w-0">
                        <h3
                          className="text-lg font-semibold text-gray-900 mb-1 cursor-pointer hover:text-teal-600 transition-colors"
                          onClick={() =>
                            navigate(`/tutor/${rating.tutorId}/details`)
                          }
                        >
                          {rating.tutorName}
                        </h3>

                        {/* Star Rating */}
                        <div className="flex items-center gap-2 mb-3">
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star
                                key={star}
                                className={`h-5 w-5 ${
                                  star <= rating.rating
                                    ? 'fill-orange-400 text-orange-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                          <Badge variant="outline" className="font-medium">
                            {rating.rating.toFixed(1)}
                          </Badge>
                        </div>

                        {/* Review Content */}
                        {rating.content && (
                          <p className="text-gray-700 leading-relaxed mb-3">
                            {rating.content}
                          </p>
                        )}

                        {/* Metadata */}
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                          <span>
                            {t('booking.rating.myRatings.created')}{' '}
                            {format(new Date(rating.createdAt), 'MMM d, yyyy')}
                          </span>
                          {rating.modifiedAt && (
                            <span>
                              {t('booking.rating.myRatings.edited')}{' '}
                              {format(
                                new Date(rating.modifiedAt),
                                'MMM d, yyyy'
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex md:flex-col gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditRating(rating)}
                        className="flex items-center gap-2"
                      >
                        <Pencil className="h-4 w-4" />
                        {t('booking.rating.myRatings.edit')}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Rating Dialog */}
      {selectedRating && (
        <RatingDialog
          open={isDialogOpen}
          onOpenChange={handleDialogClose}
          tutorId={selectedRating.tutorId}
          tutorName={selectedRating.tutorName}
          existingRating={selectedRating}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  )
}

export default MyRatings
