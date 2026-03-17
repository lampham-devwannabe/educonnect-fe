import axios from '@/services/axios'
import type {
  AdminStatistics,
  AdminStatisticsSummary,
  TutorTeachingStatistics,
} from '@/models/adminStatistics'

/**
 * Get general admin statistics
 */
export const getAdminStatistics = async (): Promise<AdminStatistics> => {
  const response = await axios.get('/admin/statistics')

  if (response.data.code !== 1000) {
    throw new Error(response.data.message || 'Failed to fetch admin statistics')
  }

  return response.data.result
}

/**
 * Get admin statistics summary
 */
export const getAdminStatisticsSummary =
  async (): Promise<AdminStatisticsSummary> => {
    const response = await axios.get('/admin/statistics/summary')

    if (response.data.code !== 1000) {
      throw new Error(
        response.data.message || 'Failed to fetch admin statistics summary'
      )
    }

    return response.data.result
  }

/**
 * Get teaching statistics for a specific tutor
 */
export const getTutorTeachingStatistics = async (
  userId: string
): Promise<TutorTeachingStatistics> => {
  const response = await axios.get(`/admin/teaching-statistics/tutor/${userId}`)

  if (response.data.code !== 1000) {
    throw new Error(
      response.data.message || 'Failed to fetch tutor teaching statistics'
    )
  }

  return response.data.result
}
