import type { CourseDetails } from './course'

export interface WishlistResponse {
  wishlistId: number
  course: CourseDetails
  isAvailable: boolean
}
