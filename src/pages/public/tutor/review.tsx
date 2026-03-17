import React, { useEffect, useState } from 'react'
import { StarRating } from '@/components/star-rating'
import { RatingDistribution } from '@/components/rating-distribution'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import {
  getTutorRatings,
  getTutorRatingSummary,
} from '@/services/api/ratingApi'
import type { TutorRatingDTO, TutorRatingSummaryDTO } from '@/models/rating'
import type { PaginatedResponse } from '@/models/pagination'
import { useTranslation } from 'react-i18next'

interface TutorReviewsProps {
  tutorId: string
}

const TutorReviews: React.FC<TutorReviewsProps> = ({ tutorId }) => {
  const { t } = useTranslation()
  const [summary, setSummary] = useState<TutorRatingSummaryDTO | null>(null)
  const [ratings, setRatings] = useState<TutorRatingDTO[]>([])
  const [page, setPage] = useState<number>(0)
  const [totalPages, setTotalPages] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(true)

  const pageSize = 10

  const fetchRatingSummary = async (): Promise<void> => {
    try {
      const data = await getTutorRatingSummary(tutorId)
      if (data) {
        setSummary(data)
      }
    } catch (error) {
      console.error('Error fetching rating summary:', error)
    }
  }

  const fetchRatings = async (pageNum: number): Promise<void> => {
    try {
      setLoading(true)
      const data: PaginatedResponse<TutorRatingDTO> | null =
        await getTutorRatings(tutorId, pageNum, pageSize)
      if (data) {
        setRatings(data.content || [])
        setTotalPages(data.totalPages || 0)
      }
    } catch (error) {
      console.error('Error fetching ratings:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRatingSummary()
    fetchRatings(0)
  }, [tutorId])

  const handlePageChange = (newPage: number): void => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage)
      fetchRatings(newPage)
    }
  }

  const ratingDistribution: { [key: number]: number } = {
    5: summary?.fiveStarCount || 0,
    4: summary?.fourStarCount || 0,
    3: summary?.threeStarCount || 0,
    2: summary?.twoStarCount || 0,
    1: summary?.oneStarCount || 0,
  }

  return (
    <div className="dark:bg-gray-900 min-h-screen py-12">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="flex flex-col gap-2 mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            {t('tutorReview.title')}
          </h1>
          <p className="text-muted-foreground">
            {t('tutorReview.description')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <Card className="col-span-1 shadow-md border-0 overflow-hidden">
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 p-6 flex flex-col items-center justify-center">
              <h2 className="text-lg font-medium mb-4">
                {t('tutorReview.overallRating')}
              </h2>
              <div className="flex flex-col items-center">
                <div className="text-5xl font-bold mb-2">
                  {summary?.averageRating?.toFixed(1) || '0.0'}
                </div>
                <StarRating
                  rating={summary?.averageRating || 0}
                  size="lg"
                  className="mb-2"
                />
                <p className="text-sm text-muted-foreground">
                  {t('tutorReview.basedOn', {
                    count: summary?.totalRatings || 0,
                  })}
                </p>
              </div>
            </div>
          </Card>

          <Card className="col-span-1 lg:col-span-2 shadow-md border-0">
            <div className="p-6">
              <h2 className="text-lg font-medium mb-4">
                {t('tutorReview.ratingDistribution')}
              </h2>
              <RatingDistribution distribution={ratingDistribution} />
            </div>
          </Card>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">
            {t('tutorReview.studentFeedback')}{' '}
            <span className="text-muted-foreground">
              ({summary?.totalRatings || 0})
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-600">{t('tutorReview.loading')}</p>
          </div>
        ) : ratings.length > 0 ? (
          <>
            <div className="space-y-6">
              {ratings.map((rating: TutorRatingDTO) => (
                <Card
                  key={rating.ratingId}
                  className="shadow-sm hover:shadow-md transition-shadow duration-200 border-0"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="flex-shrink-0">
                        <div className="flex flex-col items-center md:items-start gap-2">
                          <Avatar className="h-14 w-14 border-2 border-white shadow-sm">
                            <AvatarImage
                              src={rating.studentAvatar || '/placeholder.svg'}
                              alt={rating.studentName}
                            />
                            <AvatarFallback className="bg-primary/10 text-primary font-medium">
                              {rating.studentName.substring(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="text-center md:text-left">
                            <h3 className="font-medium">
                              {rating.studentName}
                            </h3>
                            <p className="text-xs text-muted-foreground">
                              {format(
                                new Date(rating.createdAt),
                                'MMMM d, yyyy'
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <StarRating rating={rating.rating} />
                          <Badge variant="outline" className="font-medium">
                            {rating.rating.toFixed(1)}
                          </Badge>
                        </div>

                        {rating.content && (
                          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                            {rating.content}
                          </p>
                        )}

                        {rating.modifiedAt && (
                          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                            <p className="text-xs text-muted-foreground">
                              {t('tutorReview.editedOn')}{' '}
                              {format(
                                new Date(rating.modifiedAt),
                                'MMMM d, yyyy'
                              )}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                  {t('tutorReview.pagination.previous')}
                </Button>
                <span className="text-sm text-gray-600">
                  {t('tutorReview.pagination.pageInfo', {
                    current: page + 1,
                    total: totalPages,
                  })}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page === totalPages - 1}
                >
                  {t('tutorReview.pagination.next')}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <Card className="shadow-sm border-0 bg-white dark:bg-gray-800">
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="rounded-full bg-primary/10 p-3 mb-4">💬</div>
              <h3 className="text-lg font-semibold mb-2">
                {t('tutorReview.noReviews.title')}
              </h3>
              <p className="text-muted-foreground max-w-md">
                {t('tutorReview.noReviews.description')}
              </p>
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}

export default TutorReviews
