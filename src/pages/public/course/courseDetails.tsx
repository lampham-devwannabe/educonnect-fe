import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  AlertCircle,
  GraduationCap,
  Heart,
  Star,
  ThumbsUp,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  getCourseByID,
  getCourseByTutorId,
  getCourseReviews,
  getCourseReviewsSummary,
  submitCourseReview,
  updateCourseReview,
  deleteCourseReview,
  getMyCourseReviews,
} from '@/services/api/courseApi'
import { getCourseBookingInfo } from '@/services/api/bookingApi'
import {
  addToWishlist,
  removeFromWishlist,
  isCourseInWishlist,
} from '@/services/api/wishlistApi'
import { useToast } from '@/hooks/useToast'
import type { CourseBookingInfo } from '@/models/booking'
import type {
  CourseDetails,
  CourseSummary,
  CourseReview,
} from '@/models/course'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/providers/AuthProvider'
import { useSelector } from 'react-redux'
import type { RootState } from '@/redux/store'
import { roles } from '@/constants/const'
import { formatCurrency } from '@/utils/formatCurrency'
import type { PaginatedResponse } from '@/models/paging'
import GlobalPagination from '@/components/GlobalPagination'
import NotificationBanner from '@/components/notificationBanner'
import {
  logJoinEvent,
  logWishlistEvent,
  logRatingEvent,
  logClickEvent,
  getSearchContextData,
} from '@/services/interactionLogger'

function CourseDetailsComponent(): React.ReactElement {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { t } = useTranslation()
  const { isAuthenticated } = useAuth()
  const userState = useSelector((state: RootState) => state.user)

  const [course, setCourse] = useState<CourseDetails | null>(null)
  const [bookingInfo, setBookingInfo] = useState<CourseBookingInfo | null>(null)
  const [similarCourses, setSimilarCourses] = useState<CourseSummary[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [isInWishlist, setIsInWishlist] = useState<boolean>(false)
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)

  // Review states
  const [reviewsSummary, setReviewsSummary] = useState<CourseSummary | null>(
    null
  )
  const [reviews, setReviews] = useState<CourseReview[]>([])
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [myReview, setMyReview] = useState<CourseReview | null>(null)
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewContent, setReviewContent] = useState('')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [hoveredStar, setHoveredStar] = useState(0)

  // Pagination states for reviews
  const [currentReviewPage, setCurrentReviewPage] = useState(0)
  const [totalReviewPages, setTotalReviewPages] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const reviewsPageSize = 5

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return

      setLoading(true)
      try {
        const courseData = await getCourseByID(id)

        if (courseData) {
          setCourse(courseData)

          // Fetch similar courses
          try {
            const tutorCourses = await getCourseByTutorId(
              courseData.tutor.userId
            )
            if (tutorCourses) {
              const filtered = tutorCourses
                .filter(c => c.id !== courseData.id)
                .slice(0, 4)
              setSimilarCourses(filtered)
            }
          } catch (error) {
            console.log('Error fetching similar courses:', error)
          }

          // Fetch booking info
          try {
            const bookingData = await getCourseBookingInfo(parseInt(id))
            if (bookingData) {
              setBookingInfo(bookingData)
            }
          } catch (bookingError) {
            console.log('Booking info not available:', bookingError)
          }

          // Check wishlist
          if (isAuthenticated) {
            try {
              const inWishlist = await isCourseInWishlist(courseData.id)
              setIsInWishlist(inWishlist)
            } catch (error) {
              console.log('Wishlist check not available:', error)
            }
          }

          // Fetch reviews data
          await fetchReviewsSummary(courseData.id)
          await fetchCourseReviews(courseData.id)
        } else {
          toast({
            title: t('public.course.courseNotFound'),
            description: t('public.course.courseNotFoundDesc'),
            variant: 'destructive',
          })
        }
      } catch (error) {
        console.error('Error fetching course details:', error)
        toast({
          title: 'Error',
          description: 'Failed to load course details',
          variant: 'destructive',
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id, t])

  // Fetch review summary only (called once on initial load)
  const fetchReviewsSummary = async (courseId: number) => {
    setSummaryLoading(true)
    try {
      const summary = await getCourseReviewsSummary(courseId)
      setReviewsSummary(summary)
    } catch (error) {
      console.error('Error fetching review summary:', error)
    } finally {
      setSummaryLoading(false)
    }
  }

  // Fetch course reviews with pagination
  const fetchCourseReviews = async (courseId: number, page: number = 0) => {
    setReviewsLoading(true)
    try {
      // Fetch reviews list with pagination
      const reviewsData: PaginatedResponse<CourseReview> =
        await getCourseReviews(courseId, page, reviewsPageSize)
      setReviews(reviewsData.content || [])
      setTotalReviewPages(reviewsData.totalPages || 0)
      setTotalReviews(reviewsData.totalElements || 0)
      setCurrentReviewPage(page)

      // Check if user has already reviewed
      if (
        isAuthenticated &&
        userState.currentUser?.roleName === roles.STUDENT
      ) {
        const myReviews = await getMyCourseReviews()
        const existingReview = myReviews.find(
          (r: CourseReview) => r.courseId === courseId
        )
        if (existingReview) {
          setMyReview(existingReview)
        }
      }
    } catch (error) {
      console.error('Error fetching reviews:', error)
    } finally {
      setReviewsLoading(false)
    }
  }

  const handleOpenReviewDialog = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/course/${id}` } })
      return
    }

    if (myReview) {
      setReviewRating(myReview.rating)
      setReviewContent(myReview.content)
    } else {
      setReviewRating(5)
      setReviewContent('')
    }
    setIsReviewDialogOpen(true)
  }

  const handleSubmitReview = async () => {
    if (!course || !reviewContent.trim()) {
      toast({
        title: t('public.course.reviewSection.error') || 'Lỗi',
        description:
          t('public.course.reviewSection.contentRequired') ||
          'Vui lòng nhập nội dung đánh giá',
        variant: 'destructive',
      })
      return
    }

    setIsSubmittingReview(true)
    try {
      if (myReview) {
        await updateCourseReview(myReview.id, reviewRating, reviewContent)
        toast({
          title:
            t('public.course.reviewSection.updateSuccess') ||
            'Cập nhật đánh giá thành công',
          variant: 'default',
        })
      } else {
        await submitCourseReview(course.id, reviewRating, reviewContent)
        toast({
          title:
            t('public.course.reviewSection.submitSuccess') ||
            'Gửi đánh giá thành công',
          variant: 'default',
        })
      }

      // Log RATING event if user is logged in and from search
      if (userState.currentUser?.userId) {
        const searchData = getSearchContextData()

        logRatingEvent(
          course.tutor.tutorProfileId || 0,
          userState.currentUser.userId,
          reviewRating,
          searchData
        ).catch(err => console.error('Error logging rating event:', err))
      }

      setIsReviewDialogOpen(false)
      await fetchReviewsSummary(course.id)
      await fetchCourseReviews(course.id)
    } catch (error) {
      console.error('Error submitting review:', error)
      toast({
        title: t('public.course.reviewSection.error') || 'Lỗi',
        description:
          t('public.course.reviewSection.submitError') ||
          'Không thể gửi đánh giá',
        variant: 'destructive',
      })
    } finally {
      setIsSubmittingReview(false)
    }
  }

  const handleDeleteReview = async () => {
    if (!myReview || !course) return

    try {
      await deleteCourseReview(myReview.id)
      toast({
        title:
          t('public.course.reviewSection.deleteSuccess') ||
          'Xóa đánh giá thành công',
        variant: 'default',
      })
      setMyReview(null)
      await fetchReviewsSummary(course.id)
      await fetchCourseReviews(course.id)
    } catch (error) {
      console.error('Error deleting review:', error)
      toast({
        title: t('public.course.reviewSection.error') || 'Lỗi',
        description:
          t('public.course.reviewSection.deleteError') ||
          'Không thể xóa đánh giá',
        variant: 'destructive',
      })
    }
  }

  const handleReviewPageChange = (page: number) => {
    if (course) {
      fetchCourseReviews(course.id, page - 1) // API uses 0-based indexing - only fetch reviews, not summary
    }
  }

  const renderStarRating = (
    rating: number,
    size: 'sm' | 'md' | 'lg' = 'md'
  ) => {
    const sizeClasses = {
      sm: 'w-3 h-3',
      md: 'w-4 h-4',
      lg: 'w-5 h-5',
    }

    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map(star => (
          <Star
            key={star}
            className={`${sizeClasses[size]} ${star <= rating
              ? 'fill-yellow-400 text-yellow-400'
              : 'fill-gray-200 text-gray-200'
              }`}
          />
        ))}
      </div>
    )
  }

  const renderInteractiveStars = () => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            onMouseEnter={() => setHoveredStar(star)}
            onMouseLeave={() => setHoveredStar(0)}
            onClick={() => setReviewRating(star)}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={`w-8 h-8 ${star <= (hoveredStar || reviewRating)
                ? 'fill-yellow-400 text-yellow-400'
                : 'fill-gray-200 text-gray-200'
                }`}
            />
          </button>
        ))}
      </div>
    )
  }

  const formatReviewDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date)
  }

  const handleEnrollClick = () => {
    // Check if user is authenticated
    if (!isAuthenticated) {
      // Redirect to login with return URL to come back to this course detail page
      navigate('/login', { state: { from: `/course/${id}` } })
      return
    }

    // Log JOIN event if user is logged in and from search
    if (userState.currentUser?.userId && course) {
      const searchData = getSearchContextData()

      logJoinEvent(
        course.tutor.tutorProfileId || 0,
        userState.currentUser.userId,
        searchData
      ).catch(err => console.error('Error logging join event:', err))
    }

    // Navigate to booking page for authenticated users
    navigate(`/booking/${id}`)
  }

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/course/${id}` } })
      return
    }

    if (!course) return

    try {
      if (isInWishlist) {
        await removeFromWishlist(course.id)
        setIsInWishlist(false)
        toast({
          title: t('public.course.removedFromWishlist'),
          variant: 'default',
        })
      } else {
        await addToWishlist(course.id)
        setIsInWishlist(true)
        toast({
          title: t('public.course.addedToWishlist'),
          variant: 'default',
        })
      }

      // Log WISHLIST event if user is logged in and from search
      if (userState.currentUser?.userId) {
        const searchData = getSearchContextData()

        logWishlistEvent(
          course.tutor.tutorProfileId || 0,
          userState.currentUser.userId,
          searchData
        ).catch(err => console.error('Error logging wishlist event:', err))
      }
    } catch (error) {
      console.error('Error toggling wishlist:', error)
      toast({
        title: 'Error',
        description: t('public.course.wishlistError'),
        variant: 'destructive',
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-purple-50">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <Skeleton className="h-12 w-48 mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Skeleton className="h-[400px] w-full rounded-xl mb-6" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
            <Skeleton className="h-[600px] w-full rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-purple-50 flex items-center justify-center">
        <Card className="max-w-md mx-4">
          <CardContent className="pt-8 text-center">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {t('public.course.courseNotFound')}
            </h2>
            <p className="text-gray-600 mb-6">
              {t('public.course.courseNotFoundDesc')}
            </p>
            <Button onClick={() => navigate('/courses')}>
              {t('public.course.browseAllCourses')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 relative overflow-hidden w-full py-16">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <Button
          variant="ghost"
          onClick={() => navigate('/courses')}
          className="mb-6 -ml-2 bg-white hover:bg-orange-500 hover:text-white"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('public.course.backToCourses')}
        </Button>

        {/* Course Title and Action Buttons */}
        <div className="flex items-start justify-between gap-4 mb-6">
          <h1 className="text-3xl font-bold text-gray-900">{course.name}</h1>

          <div className="flex gap-2 flex-shrink-0 items-center">
            {/* Enrollment Success Banner - Compact */}
            {bookingInfo?.alreadyJoined && !bookingInfo.joinedClassId && (
              <NotificationBanner
                variant="success"
                title={t('public.course.youreEnrolled')}
              />
            )}
            {isAuthenticated &&
              userState.currentUser?.roleName === roles.STUDENT && (
                <Button
                  variant="outline"
                  onClick={handleWishlistToggle}
                  className="hover:bg-pink-50"
                >
                  <Heart
                    className={`h-5 w-5 mr-2 transition-colors ${isInWishlist
                      ? 'fill-red-500 text-red-500'
                      : 'text-gray-400'
                      }`}
                  />
                  {isInWishlist
                    ? t('public.course.removeFromWishlist') ||
                    'Xóa khỏi yêu thích'
                    : t('public.course.addToWishlist') || 'Thêm vào yêu thích'}
                </Button>
              )}
            {/* Wishlist Button */}

            {/* Enroll Button */}
            {(!isAuthenticated ||
              (userState.currentUser?.roleName === roles.STUDENT &&
                bookingInfo?.alreadyJoined === false)) && (
                <Button
                  onClick={handleEnrollClick}
                  className="bg-orange-600 hover:bg-orange-700 text-white"
                  size="lg"
                >
                  {!isAuthenticated
                    ? t('public.course.loginToEnroll')
                    : t('public.course.enrollNow') || 'Enroll Now'}
                </Button>
              )}

            {bookingInfo?.alreadyJoined && bookingInfo.joinedClassId && (
              <Button
                onClick={() => navigate(`/class/${bookingInfo.joinedClassId}`)}
                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                size="lg"
              >
                <GraduationCap className="mr-2 h-5 w-5" />
                {t('public.course.goToClass')}
              </Button>
            )}
          </div>
        </div>

        {/* Show messages */}
        {isAuthenticated &&
          userState.currentUser?.roleName !== roles.STUDENT &&
          !bookingInfo?.alreadyJoined && (
            <div className="p-4 bg-amber-50 border-2 border-amber-200 rounded-lg text-center mb-6">
              <p className="text-amber-900 font-semibold">
                {t('public.course.onlyStudentsCanEnroll') ||
                  'Only students can enroll in courses'}
              </p>
            </div>
          )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Course Info and Instructor */}
          <div className="space-y-6">
            {/* Combined Image and Course Information */}
            <Card>
              <CardContent className="p-6 space-y-4">
                {/* Image or Name Fallback */}
                <div className="relative aspect-video rounded-lg overflow-hidden">
                  {course.pictureUrl ? (
                    <img
                      src={course.pictureUrl}
                      alt={course.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-orange-500 flex items-center justify-center">
                      <GraduationCap className="w-20 h-20 text-white/80" />
                    </div>
                  )}
                </div>

                {/* Course Information */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold">
                      {t('public.course.courseInformation') ||
                        'Course Information'}
                    </h3>
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between py-2">
                      <span className="text-gray-600 font-medium">
                        {t('public.course.type')}
                      </span>
                      <span className="font-semibold text-gray-900">
                        {course.type === 'SELF_PACED'
                          ? t('public.course.selfPaced')
                          : course.type === 'ONLINE'
                            ? t('public.course.online')
                            : course.type}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">
                        {t('public.course.students')}
                      </span>
                      <span className="font-semibold">
                        {course.totalEnrolled}
                      </span>
                    </div>
                    <Separator />

                    <div className="border-orange-200 shadow-sm my-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs uppercase">
                          {t('public.course.price')}
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-bold text-orange-600">
                            {formatCurrency(course.price || 0)}
                          </span>
                          <span className="text-xl font-bold text-orange-600">
                            đ
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Instructor Card */}
            <Card className="border-0 h-fit overflow-hidden shadow-lg">
              <div className="relative bg-[#6750db] pt-8 pb-24">
                <h2 className="text-white text-xl font-semibold px-6">
                  {t('public.course.instructor') || 'Giảng viên'}
                </h2>
              </div>
              <CardContent className="relative -mt-16 pb-8">
                <div className="flex flex-col items-center text-center">
                  <Avatar className="h-36 w-36 border-[6px] border-white shadow-xl mb-4">
                    <AvatarImage
                      src={course.tutor.avatar || ''}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-orange-500 text-white text-4xl">
                      {course.tutor.firstName.charAt(0)}
                      {course.tutor.lastName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>

                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {course.tutor.lastName} {course.tutor.firstName}
                  </h3>

                  <Button
                    variant="link"
                    className="text-orange-500 hover:text-orange-600 p-0 h-auto font-medium text-base"
                    onClick={() => {
                      // Log CLICK event when viewing tutor profile from course
                      if (isAuthenticated && userState.currentUser?.userId) {
                        const searchData = getSearchContextData()
                        logClickEvent(
                          course.tutor.tutorProfileId || 0,
                          userState.currentUser.userId,
                          searchData
                        ).catch(err => console.error('Error logging click event:', err))
                      }
                      navigate(`/tutor/${course.tutor.tutorProfileId}`)
                    }}
                  >
                    {t('public.course.viewProfile') || 'Xem hồ sơ'} →
                  </Button>
                </div>

                {/* Similar Courses by Same Instructor */}
                {similarCourses.length > 0 && (
                  <div className="mt-6 pt-6 border-t">
                    <h4 className="text-sm font-semibold text-gray-700 mb-4">
                      {t('public.course.otherCourses') || 'Các khóa học khác'}
                    </h4>
                    <div className="space-y-2">
                      {similarCourses.map(similarCourse => (
                        <div
                          key={similarCourse.id}
                          className="flex gap-3 p-2 bg-white rounded-lg hover:shadow-md transition-all cursor-pointer border border-gray-200 hover:border-orange-300"
                          onClick={() => {
                            // Log CLICK event for similar course navigation
                            if (isAuthenticated && userState.currentUser?.userId) {
                              const searchData = getSearchContextData()
                              logClickEvent(
                                course.tutor.tutorProfileId || 0,
                                userState.currentUser.userId,
                                searchData
                              ).catch(err => console.error('Error logging click event:', err))
                            }
                            navigate(`/course/${similarCourse.id}`)
                          }}
                        >
                          {/* Course Image */}
                          <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden shadow-sm">
                            {similarCourse.pictureUrl ? (
                              <img
                                src={similarCourse.pictureUrl}
                                alt={similarCourse.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-orange-400 to-orange-500 flex items-center justify-center">
                                <GraduationCap className="w-7 h-7 text-white" />
                              </div>
                            )}
                          </div>

                          {/* Course Info */}
                          <div className="flex-1 flex flex-col justify-center min-w-0">
                            <h5 className="text-sm font-semibold text-gray-900 line-clamp-2 mb-1">
                              {similarCourse.name}
                            </h5>
                            <span className="text-xs text-orange-500 hover:text-orange-600 font-medium">
                              {t('public.course.viewDetails') || 'View Details'}{' '}
                              →
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Reviews Summary Card - Moved here below instructor */}
            {reviewsSummary && reviewsSummary.totalReviews > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {t('public.course.reviewSection.title') ||
                      'Đánh giá khóa học'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {summaryLoading ? (
                    <Skeleton className="h-64 w-full" />
                  ) : (
                    <div className="rounded-lg bg-gray-50 border border-gray-200">
                      <div className="p-6">
                        {/* Overall Rating - Centered */}
                        <div className="flex flex-col items-center justify-center mb-6">
                          <div className="inline-flex items-baseline gap-2 mb-2">
                            <div className="text-5xl font-bold text-orange-600">
                              {reviewsSummary.averageRating.toFixed(1)}
                            </div>
                            <span className="text-xl font-medium text-gray-400">
                              /5
                            </span>
                          </div>
                          <div className="flex gap-1 mb-2">
                            {renderStarRating(
                              Math.round(reviewsSummary.averageRating),
                              'lg'
                            )}
                          </div>
                          <p className="text-sm text-gray-600">
                            {reviewsSummary.totalReviews}{' '}
                            {t('public.course.reviewSection.total') ||
                              'đánh giá'}
                          </p>
                        </div>

                        {/* Rating Distribution - Full Width */}
                        <div className="space-y-2">
                          {[5, 4, 3, 2, 1].map(star => {
                            const count = reviewsSummary[
                              `${['five', 'four', 'three', 'two', 'one'][5 - star]}StarCount` as keyof CourseSummary
                            ] as number
                            const percentage = reviewsSummary[
                              `${['five', 'four', 'three', 'two', 'one'][5 - star]}StarPercentage` as keyof CourseSummary
                            ] as number

                            return (
                              <div
                                key={star}
                                className="flex items-center gap-3"
                              >
                                <div className="flex items-center gap-1.5 min-w-[50px]">
                                  <span className="text-sm font-medium text-gray-700 w-3">
                                    {star}
                                  </span>
                                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                </div>
                                <div className="flex-1 relative h-2.5 bg-gray-200 rounded-full overflow-hidden">
                                  <div
                                    className="absolute inset-y-0 left-0 bg-orange-500 rounded-full transition-all duration-300"
                                    style={{ width: `${percentage}%` }}
                                  ></div>
                                </div>
                                <span className="text-sm font-medium text-gray-600 min-w-[30px] text-right">
                                  {count}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column: Description, Syllabus and Reviews */}
          <div className="lg:col-span-2 space-y-6">
            {/* Course Description */}
            {course.description && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {t('public.course.description') || 'Description'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-gray-700 text-sm">
                    {isDescriptionExpanded ||
                      course.description.length <= 150 ? (
                      <p className="whitespace-pre-wrap">
                        {course.description}
                      </p>
                    ) : (
                      <p className="whitespace-pre-wrap">
                        {course.description.slice(0, 150)}...{' '}
                      </p>
                    )}
                    {course.description.length > 150 && (
                      <button
                        onClick={() =>
                          setIsDescriptionExpanded(!isDescriptionExpanded)
                        }
                        className="text-blue-600 hover:text-blue-700 font-medium mt-2 inline-block"
                      >
                        {isDescriptionExpanded
                          ? t('public.course.showLess') || 'Show Less'
                          : t('public.course.readMore') || 'Read More'}
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Syllabus */}
            {course.syllabus ? (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {t('public.course.syllabus') || 'Syllabus'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="text-xl font-semibold mb-2">
                      {course.syllabus.name}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {course.syllabus.description}
                    </p>
                  </div>

                  {course.syllabus.target && (
                    <div>
                      <div className="text-sm font-semibold mb-2 text-gray-700">
                        {t('public.course.targetAudience') || 'Target Audience'}
                      </div>
                      <p className="text-gray-600 text-sm">
                        {course.syllabus.target}
                      </p>
                    </div>
                  )}

                  <Separator />

                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500 mb-1">
                        {t('public.course.level')}
                      </div>
                      <div className="font-semibold">
                        {course.syllabus.level}
                      </div>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500 mb-1">
                        {t('public.course.modules')}
                      </div>
                      <div className="font-semibold">
                        {course.syllabus.totalModules}
                      </div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500 mb-1">
                        {t('public.course.lessons')}
                      </div>
                      <div className="font-semibold">
                        {course.syllabus.totalLessons}
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Modules and Lessons */}
                  {!course.syllabus?.modules ||
                    course.syllabus.modules.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-600">
                        {t('public.course.noModulesAvailable') ||
                          'No modules available for this course yet.'}
                      </p>
                    </div>
                  ) : (
                    <div className="max-h-[500px] overflow-y-auto space-y-3">
                      {course.syllabus.modules.map((module, index) => {
                        return (
                          <Accordion
                            key={module.moduleId || index}
                            type="single"
                            collapsible
                          >
                            <AccordionItem
                              value={`module-${index}`}
                              className="border rounded-lg bg-white"
                            >
                              <AccordionTrigger className="px-4 hover:no-underline hover:bg-gray-50">
                                <div className="flex items-center justify-between w-full pr-4">
                                  <span className="font-semibold text-gray-900">
                                    {module.title ||
                                      `${t('public.course.module')} ${index + 1}`}
                                  </span>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="px-4 pb-4">
                                <div className="space-y-2 pt-2">
                                  {module.lessons &&
                                    module.lessons.length > 0 ? (
                                    module.lessons.map(
                                      (lesson, lessonIndex) => (
                                        <div
                                          key={lessonIndex}
                                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                                        >
                                          <span className="text-gray-700 font-medium">
                                            {lesson.title ||
                                              `Lesson ${lessonIndex + 1}`}
                                          </span>
                                        </div>
                                      )
                                    )
                                  ) : (
                                    <div className="text-center py-6 text-gray-600">
                                      {t('public.course.noLessons') ||
                                        'No lessons available'}
                                    </div>
                                  )}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="flex items-center justify-center">
                <CardContent className="text-center py-12">
                  <GraduationCap className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">
                    {t('public.course.noSyllabusAvailable') ||
                      'No Syllabus Available'}
                  </h3>
                  <p className="text-gray-500 text-sm">
                    {t('public.course.noSyllabusDesc') ||
                      'This course does not have a syllabus yet.'}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Reviews Section - Moved to bottom */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>
                    {t('public.course.reviewSection.allReviews') ||
                      'Tất cả đánh giá'}
                  </CardTitle>
                  {isAuthenticated &&
                    userState.currentUser?.roleName === roles.STUDENT &&
                    bookingInfo?.alreadyJoined && (
                      <Button onClick={handleOpenReviewDialog} size="sm">
                        {myReview
                          ? t('public.course.reviewSection.edit') ||
                          'Chỉnh sửa đánh giá'
                          : t('public.course.reviewSection.write') ||
                          'Viết đánh giá'}
                      </Button>
                    )}
                </div>
              </CardHeader>
              <CardContent>
                {reviewsLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-32 w-full" />
                    <Skeleton className="h-24 w-full" />
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Reviews List */}
                    {reviews.length > 0 ? (
                      <div className="space-y-5 mt-8">
                        <div className="space-y-4">
                          {reviews.map(review => (
                            <div
                              key={review.id}
                              className="group relative overflow-hidden p-5 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-orange-300 transition-all duration-300"
                            >
                              <div className="relative flex items-start gap-4">
                                <Avatar className="h-12 w-12 ring-2 ring-orange-100 ring-offset-2 transition-transform group-hover:scale-105">
                                  <AvatarImage
                                    src={review.studentAvatar || ''}
                                  />
                                  <AvatarFallback className="bg-gradient-to-br from-orange-500 to-amber-500 text-white font-semibold">
                                    {review.studentName.charAt(0)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-bold text-gray-900 text-base">
                                      {review.studentName}
                                    </h4>
                                    {myReview?.id === review.id && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleDeleteReview}
                                        className="text-red-600 hover:text-red-700 hover:bg-red-50 -mr-2"
                                      >
                                        {t(
                                          'public.course.reviewSection.delete'
                                        ) || 'Xóa'}
                                      </Button>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-3 mb-3">
                                    <div className="flex gap-0.5">
                                      {renderStarRating(review.rating, 'sm')}
                                    </div>
                                    <span className="text-xs text-gray-500 font-medium">
                                      •
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      {formatReviewDate(review.createdAt)}
                                    </span>
                                  </div>
                                  <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                                    {review.content}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <ThumbsUp className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-600">
                          {t('public.course.reviewSection.noReviews') ||
                            'Chưa có đánh giá nào'}
                        </p>
                        {isAuthenticated &&
                          userState.currentUser?.roleName === roles.STUDENT &&
                          bookingInfo?.alreadyJoined && (
                            <Button
                              onClick={handleOpenReviewDialog}
                              className="mt-4"
                            >
                              {t('public.course.reviewSection.beFirst') ||
                                'Là người đầu tiên đánh giá'}
                            </Button>
                          )}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>

              {/* Pagination */}
              {!reviewsLoading &&
                reviews.length > 0 &&
                totalReviewPages > 1 && (
                  <GlobalPagination
                    currentPage={currentReviewPage + 1}
                    totalPages={totalReviewPages}
                    pageSize={reviewsPageSize}
                    totalItems={totalReviews}
                    currentPageDataLength={reviews.length}
                    onPageChange={handleReviewPageChange}
                  />
                )}
            </Card>
          </div>
        </div>
      </div>

      {/* Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {myReview
                ? t('public.course.reviewSection.editTitle') ||
                'Chỉnh sửa đánh giá'
                : t('public.course.reviewSection.writeTitle') ||
                'Viết đánh giá'}
            </DialogTitle>
            <DialogDescription>
              {t('public.course.reviewSection.dialogDesc') ||
                'Chia sẻ trải nghiệm của bạn về khóa học này'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Rating */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {t('public.course.reviewSection.rating') || 'Đánh giá'}
              </label>
              <div className="flex items-center gap-2">
                {renderInteractiveStars()}
                <span className="text-sm text-gray-600 ml-2">
                  {reviewRating} / 5
                </span>
              </div>
            </div>

            {/* Review Content */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {t('public.course.reviewSection.content') ||
                  'Nội dung đánh giá'}
              </label>
              <Textarea
                placeholder={
                  t('public.course.reviewSection.contentPlaceholder') ||
                  'Chia sẻ suy nghĩ của bạn về khóa học...'
                }
                value={reviewContent}
                onChange={e => setReviewContent(e.target.value)}
                rows={5}
                className="resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsReviewDialogOpen(false)}
              disabled={isSubmittingReview}
            >
              {t('public.course.reviewSection.cancel') || 'Hủy'}
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={isSubmittingReview || !reviewContent.trim()}
            >
              {isSubmittingReview
                ? t('public.course.reviewSection.submitting') || 'Đang gửi...'
                : myReview
                  ? t('public.course.reviewSection.update') || 'Cập nhật'
                  : t('public.course.reviewSection.submit') || 'Gửi đánh giá'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function CourseDetails(): React.ReactElement {
  return <CourseDetailsComponent />
}
