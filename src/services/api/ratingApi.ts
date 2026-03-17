import { apiResponseCodes } from '@/constants/const'
import axios from '@/services/axios'
import type { apiResponse } from '@/models/apiResponse'
import type { PaginatedResponse } from '@/models/pagination'
import type {
  CreateTutorRatingRequest,
  UpdateTutorRatingRequest,
  TutorRatingDTO,
  TutorRatingSummaryDTO,
} from '@/models/rating'

/**
 * Create a new rating
 * POST /api/ratings
 * Requires authentication (STUDENT role)
 */
export async function createRating(
  request: CreateTutorRatingRequest
): Promise<TutorRatingDTO | null> {
  try {
    const response = await axios.post<apiResponse<TutorRatingDTO>>(
      '/ratings',
      request
    )
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result || null
    }
  } catch (error) {
    console.error('Error creating rating:', error)
  }
  return null
}

/**
 * Update an existing rating
 * PUT /api/ratings/{ratingId}
 * Requires authentication (STUDENT role, must be owner)
 */
export async function updateRating(
  ratingId: number,
  request: UpdateTutorRatingRequest
): Promise<TutorRatingDTO | null> {
  try {
    const response = await axios.put<apiResponse<TutorRatingDTO>>(
      `/ratings/${ratingId}`,
      request
    )
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result || null
    }
  } catch (error) {
    console.error('Error updating rating:', error)
  }
  return null
}

/**
 * Delete a rating
 * DELETE /api/ratings/{ratingId}
 * Requires authentication (STUDENT role, must be owner)
 */
export async function deleteRating(ratingId: number): Promise<boolean> {
  try {
    const response = await axios.delete<apiResponse<void>>(
      `/ratings/${ratingId}`
    )
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return true
    }
  } catch (error) {
    console.error('Error deleting rating:', error)
  }
  return false
}

/**
 * Get tutor ratings (paginated)
 * GET /api/ratings/tutor/{tutorId}
 * Public endpoint
 */
export async function getTutorRatings(
  tutorId: string,
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<TutorRatingDTO> | null> {
  try {
    const response = await axios.get<
      apiResponse<PaginatedResponse<TutorRatingDTO>>
    >(`/ratings/tutor/${tutorId}?page=${page}&size=${size}`)
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result || null
    }
  } catch (error) {
    console.error('Error fetching tutor ratings:', error)
  }
  return null
}

/**
 * Get tutor rating summary
 * GET /api/ratings/tutor/{tutorId}/summary
 * Public endpoint
 */
export async function getTutorRatingSummary(
  tutorId: string
): Promise<TutorRatingSummaryDTO | null> {
  try {
    const response = await axios.get<apiResponse<TutorRatingSummaryDTO>>(
      `/ratings/tutor/${tutorId}/summary`
    )
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result || null
    }
  } catch (error) {
    console.error('Error fetching tutor rating summary:', error)
  }
  return null
}

/**
 * Get current student's ratings
 * GET /api/ratings/my-ratings
 * Requires authentication (STUDENT role)
 */
export async function getMyRatings(): Promise<TutorRatingDTO[]> {
  try {
    const response = await axios.get<apiResponse<TutorRatingDTO[]>>(
      '/ratings/my-ratings'
    )
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result || []
    }
  } catch (error) {
    console.error('Error fetching my ratings:', error)
  }
  return []
}

/**
 * Get current student's rating for a specific tutor
 * GET /api/ratings/my-rating/tutor/{tutorId}
 * Requires authentication (STUDENT role)
 */
export async function getMyRatingForTutor(
  tutorId: string
): Promise<TutorRatingDTO | null> {
  try {
    const response = await axios.get<apiResponse<TutorRatingDTO>>(
      `/ratings/my-rating/tutor/${tutorId}`
    )
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result || null
    }
  } catch (error) {
    console.error('Error fetching my rating for tutor:', error)
  }
  return null
}
