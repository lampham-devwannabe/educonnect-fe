import axios from '@/services/axios'
import type {
  TutorMonthlySummaryResponse,
  TutorMonthlyDashboard,
  TutorMonthlyDetail,
} from '@/models/adminStatistics'
import { apiResponseCodes } from '@/constants/const'

/**
 * Get paginated tutor monthly summaries
 */
export const getTutorMonthlySummaries = async (
  year: number,
  month: number,
  page: number = 0,
  size: number = 10,
  sortBy: string = 'teachingHours',
  sortDirection: 'ASC' | 'DESC' = 'DESC'
): Promise<TutorMonthlySummaryResponse> => {
  const response = await axios.get(
    `/admin/tutors/monthly-summaries/${year}/${month}`,
    {
      params: {
        page,
        size,
        sortBy,
        sortDirection,
      },
    }
  )

  if (response.data.code !== apiResponseCodes.SUCCESS) {
    throw new Error(
      response.data.message || 'Failed to fetch tutor monthly summaries'
    )
  }

  return response.data.result
}

/**
 * Get tutor monthly dashboard overview
 */
export const getTutorMonthlyDashboard = async (
  year: number,
  month: number
): Promise<TutorMonthlyDashboard> => {
  const response = await axios.get(
    `/admin/tutors/monthly-dashboard/${year}/${month}`
  )

  if (response.data.code !== apiResponseCodes.SUCCESS) {
    throw new Error(
      response.data.message || 'Failed to fetch tutor monthly dashboard'
    )
  }

  return response.data.result
}

/**
 * Get detailed tutor monthly statistics
 */
export const getTutorMonthlyDetail = async (
  id: number,
  year: number,
  month: number
): Promise<TutorMonthlyDetail> => {
  const response = await axios.get(
    `/admin/tutors/monthly-detail/${id}/${year}/${month}`
  )

  if (response.data.code !== apiResponseCodes.SUCCESS) {
    throw new Error(
      response.data.message || 'Failed to fetch tutor monthly detail'
    )
  }

  return response.data.result
}
