import type { apiResponse } from '@/models/apiResponse'
import { apiResponseCodes } from '@/constants/const'
import axios from '@/services/axios'
import type {
  BookingDetails,
  BookingListResponse,
  BookingRequest,
  BookingResponse,
  CourseBookingInfo,
  JoinBookingRequest,
  JoinBookingResponse,
  TrialLessonResponse,
} from '@/models/booking'
import type { PaginatedResponse } from '@/models/paging'
import type { SesionDataForTrialClass } from '@/models/schedule'

export const createBooking = async (
  data: BookingRequest
): Promise<BookingResponse | null> => {
  try {
    const response = await axios.post<apiResponse<BookingResponse>>(
      '/booking',
      data
    )

    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result
    ) {
      return response.data.result
    }
    return null
  } catch (error) {
    console.error('Error creating booking:', error)
    throw error
  }
}

export const approveBooking = async (bookingId: number): Promise<boolean> => {
  try {
    const response = await axios.post<apiResponse<string>>(
      `/booking/${bookingId}/approve`
    )

    return response.data.code === apiResponseCodes.SUCCESS
  } catch (error) {
    console.error('Error approving booking:', error)
    throw error
  }
}

export const rejectBooking = async (bookingId: number): Promise<boolean> => {
  try {
    const response = await axios.post<apiResponse<string>>(
      `/booking/${bookingId}/reject`
    )

    return response.data.code === apiResponseCodes.SUCCESS
  } catch (error) {
    console.error('Error rejecting booking:', error)
    throw error
  }
}

export const joinBooking = async (
  data: JoinBookingRequest
): Promise<JoinBookingResponse | null> => {
  try {
    const response = await axios.post<apiResponse<JoinBookingResponse>>(
      '/booking/join',
      data
    )

    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result
    ) {
      return response.data.result
    }
    return null
  } catch (error) {
    console.error('Error joining booking:', error)
    throw error
  }
}

export const getCourseBookingInfo = async (
  courseId: number
): Promise<CourseBookingInfo | null> => {
  try {
    const response = await axios.get<apiResponse<CourseBookingInfo>>(
      `/booking/${courseId}`,
      {
        headers: {
          'x-public-route': 'true',
        },
      }
    )

    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result
    ) {
      return response.data.result
    }
    return null
  } catch (error) {
    console.error('Error fetching course booking info:', error)
    return null
  }
}

export const getInvitedInfo = async (
  email: string,
  courseId: number
): Promise<string | null> => {
  try {
    const response = await axios.post('/students/can-invite', {
      email,
      courseId,
    })
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result
    }
    return null
  } catch (error) {
    console.error('Error checking invited info:', error)
    return null
  }
}

export const getBookingListforAdmin = async (
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID',
  search?: string,
  page?: number,
  size?: number
): Promise<PaginatedResponse<BookingListResponse> | null> => {
  try {
    const params = new URLSearchParams()

    if (page !== undefined && page !== null)
      params.append('page', page.toString())
    if (size !== undefined && size !== null)
      params.append('size', size.toString())
    if (status !== undefined && status !== null) params.append('status', status)
    if (search !== undefined && search !== null) params.append('search', search)

    const response = await axios.get(`/booking/admin/list?${params.toString()}`)
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result as PaginatedResponse<BookingListResponse>
    }
    return null
  } catch (error) {
    console.error('Error fetching booking list for admin:', error)
    return null
  }
}
export const getBookingDetails = async (
  bookingId: number
): Promise<BookingDetails | null> => {
  try {
    const response = await axios.get(`/booking/admin/${bookingId}`)
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result as BookingDetails
    }
    return null
  } catch (error) {
    console.error('Error fetching booking details:', error)
    return null
  }
}
export const bookTrailLesson = async (
  courseId: number,
  classId: number,
  sessionId: number
): Promise<TrialLessonResponse | null> => {
  try {
    const response = await axios.post(`/booking/trial`, {
      courseId,
      classId,
      sessionId,
    })
    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result
    ) {
      return response.data.result
    }
    return null
  } catch (error) {
    console.error('Error booking trial lesson:', error)
    throw error
  }
}
export const getTrialLessonInfo = async (
  classId: number
): Promise<SesionDataForTrialClass[]> => {
  try {
    const response = await axios.get(`/booking/trial/sessions/${classId}`)
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result as SesionDataForTrialClass[]
    }
    return []
  } catch (error) {
    console.error('Error fetching trial lesson info:', error)
    return []
  }
}
