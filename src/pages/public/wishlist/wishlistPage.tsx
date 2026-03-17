import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Heart, ShoppingCart } from 'lucide-react'
import type { WishlistResponse } from '@/models/wishlist'
import {
  fetchAllWishlist,
  removeFromWishlist,
} from '@/services/api/wishlistApi'
import toast from 'react-hot-toast'
import CourseCard from '@/components/courseCard'
import { Skeleton } from '@/components/ui/skeleton'

const WishlistPage = () => {
  const navigate = useNavigate()
  const [wishlistItems, setWishlistItems] = useState<WishlistResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [removingId, setRemovingId] = useState<number | null>(null)

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        setLoading(true)
        const data = await fetchAllWishlist()
        setWishlistItems(data)
      } catch (error) {
        console.error('Error fetching wishlist:', error)
        toast.error('Failed to load wishlist')
      } finally {
        setLoading(false)
      }
    }

    fetchWishlist()
  }, [])

  const handleRemoveFromWishlist = async (
    courseId: number,
    event: React.MouseEvent
  ) => {
    event.stopPropagation()

    try {
      setRemovingId(courseId)
      await removeFromWishlist(courseId)
      setWishlistItems(prev => prev.filter(item => item.course.id !== courseId))
      toast.success('Removed from wishlist')
    } catch (error) {
      console.error('Error removing from wishlist:', error)
      toast.error('Failed to remove from wishlist')
    } finally {
      setRemovingId(null)
    }
  }

  const handleViewCourse = (courseId: number) => {
    navigate(`/course/${courseId}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900">
              My Wishlist
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            {wishlistItems.length} course{wishlistItems.length !== 1 ? 's' : ''}{' '}
            saved for later
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-48 w-full" />
                <CardContent className="p-6 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : wishlistItems.length === 0 ? (
          // Empty State
          <div className="flex flex-col items-center justify-center py-20">
            <div className="bg-white rounded-full p-8 mb-6 shadow-lg">
              <Heart className="w-20 h-20 text-gray-300" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-gray-600 text-center mb-6 max-w-md">
              Start adding courses you're interested in to your wishlist and
              come back to them later.
            </p>
            <Button
              onClick={() => navigate('/courses')}
              className="bg-[#6750db] hover:bg-[#5640c9] text-white"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Browse Courses
            </Button>
          </div>
        ) : (
          // Wishlist Grid
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map(item => (
              <CourseCard
                key={item.wishlistId}
                course={item.course}
                onClick={() => handleViewCourse(item.course.id)}
                onRemove={e => handleRemoveFromWishlist(item.course.id, e)}
                removing={removingId === item.course.id}
                showRemoveButton={true}
                typeLabel={{
                  online: 'Online',
                  selfPaced: 'Self-Paced',
                }}
                noDescriptionText="No description available"
                freeText="Free"
              />
            ))}
          </div>
        )}

        {/* Back to Courses Button */}
        {!loading && wishlistItems.length > 0 && (
          <div className="mt-12 text-center">
            <Button
              onClick={() => navigate('/courses')}
              variant="outline"
              className="border-2"
            >
              <ShoppingCart className="w-4 h-4 mr-2" />
              Continue Shopping
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

export default WishlistPage
