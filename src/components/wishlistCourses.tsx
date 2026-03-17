import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { BookOpen, ChevronRight, Trash2 } from 'lucide-react'
import type { WishlistResponse } from '@/models/wishlist'
import type { RootState } from '@/redux/store'
import { roles } from '@/constants/const'
import {
  fetchAllWishlist,
  removeFromWishlist,
} from '@/services/api/wishlistApi'
import { formatCurrency } from '@/utils/formatCurrency'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import toast from 'react-hot-toast'

const WishlistCourses = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const userState = useSelector((state: RootState) => state.user)
  const [wishlistItems, setWishlistItems] = useState<WishlistResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [removingId, setRemovingId] = useState<number | null>(null)

  // Only show if user is authenticated and is a student
  const isStudent =
    userState.isAuthenticated &&
    userState.currentUser?.roleName === roles.STUDENT

  useEffect(() => {
    const fetchWishlist = async () => {
      if (!isStudent) return

      try {
        setLoading(true)
        const data = await fetchAllWishlist()
        setWishlistItems(data.slice(0, 3)) // Show only 3 items on homepage
      } catch (error) {
        console.error('Error fetching wishlist:', error)
        toast.error(t('wishlist.failedToLoad'))
      } finally {
        setLoading(false)
      }
    }

    fetchWishlist()
  }, [isStudent])

  const handleRemoveFromWishlist = async (
    courseId: number,
    event: React.MouseEvent
  ) => {
    event.stopPropagation()
    event.preventDefault()

    try {
      setRemovingId(courseId)
      await removeFromWishlist(courseId)
      setWishlistItems(prev => prev.filter(item => item.course.id !== courseId))
      toast.success(t('courseDetails.removedFromWishlist'))
    } catch (error) {
      console.error('Error removing from wishlist:', error)
      toast.error(t('courseDetails.wishlistError'))
    } finally {
      setRemovingId(null)
    }
  }

  const handleCourseClick = (courseId: number) => {
    navigate(`/course/${courseId}`)
  }

  // Don't show section if user is not a student
  if (!isStudent) return null

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
              {t('wishlist.title')}
            </h2>
            <p className="text-gray-600 text-lg">{t('wishlist.subtitle')}</p>
          </div>
          <Button
            onClick={() => navigate('/courses')}
            variant="outline"
            className="hidden md:flex items-center gap-2"
          >
            {t('wishlist.viewAllCourse')}
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div
                key={i}
                className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100"
              >
                <Skeleton className="h-48 w-full" />
                <div className="p-6 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : wishlistItems.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-xl shadow-lg border-2 border-dashed border-gray-300 p-16">
            <div className="text-center max-w-md mx-auto">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-purple-100 flex items-center justify-center">
                <BookOpen className="h-10 w-10 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                {t('wishlist.emptyTitle')}
              </h3>
              <p className="text-gray-600 mb-6">{t('wishlist.emptyMessage')}</p>
              <Button
                onClick={() => navigate('/courses')}
                className="bg-[#6750db] hover:bg-[#5a42c1] text-white"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                {t('wishlist.browseCourses')}
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map(item => (
              <div
                key={item.wishlistId}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 border border-gray-100 group"
              >
                {/* Course Image */}
                <div
                  className={`relative h-48 flex items-center justify-center overflow-hidden ${
                    item.course.pictureUrl
                      ? 'bg-gradient-to-br from-gray-200 to-gray-400'
                      : 'bg-[#614BD4]'
                  }`}
                >
                  {item.course.pictureUrl ? (
                    <img
                      src={item.course.pictureUrl}
                      alt={item.course.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <BookOpen className="h-16 w-16 text-white" />
                  )}

                  {/* Type Badge - Top Left */}
                  <Badge className="absolute top-4 left-4 bg-orange-500 hover:bg-orange-600 text-white">
                    {item.course.type === 'ONLINE'
                      ? t('wishlist.online')
                      : t('wishlist.selfPaced')}
                  </Badge>

                  {/* Remove Button - Top Right */}
                  <Button
                    onClick={e => handleRemoveFromWishlist(item.course.id, e)}
                    variant="destructive"
                    size="icon"
                    className="absolute top-4 right-4 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    disabled={removingId === item.course.id}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                {/* Card Content - Clickable */}
                <div
                  className="p-6 space-y-4 cursor-pointer"
                  onClick={() => handleCourseClick(item.course.id)}
                >
                  {/* Course Title */}
                  <h3 className="text-xl font-semibold text-gray-900 line-clamp-2 min-h-[3.5rem]">
                    {item.course.name}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-gray-600 line-clamp-2 min-h-[2.5rem]">
                    {item.course.description ||
                      t('public.course.noDescription')}
                  </p>

                  <Separator />

                  {/* Tutor and Price */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {/* Tutor Info */}
                      {item.course.tutor && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          {item.course.tutor.avatar ? (
                            <img
                              src={item.course.tutor.avatar}
                              alt={`${item.course.tutor.firstName} ${item.course.tutor.lastName}`}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 bg-[#6750db] rounded-full flex items-center justify-center text-white font-semibold">
                              {item.course.tutor.firstName.charAt(0)}
                            </div>
                          )}
                          <span>
                            {item.course.tutor.firstName}{' '}
                            {item.course.tutor.lastName}
                          </span>
                        </div>
                      )}
                    </div>
                    <span className="text-xl font-bold text-[#6750db]">
                      {item.course.price
                        ? formatCurrency(item.course.price)
                        : t('wishlist.free')}
                      {item.course.price && 'đ'}
                    </span>
                  </div>

                  {/* Status Badge */}
                  {!item.isAvailable && (
                    <Badge variant="secondary" className="bg-gray-200">
                      {t('wishlist.unavailable')}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Mobile View All Button */}
        {wishlistItems.length > 0 && (
          <div className="mt-8 flex justify-center md:hidden">
            <Button
              onClick={() => navigate('/wishlist')}
              variant="outline"
              className="flex items-center gap-2"
            >
              {t('wishlist.viewAllWishlist')}
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default WishlistCourses
