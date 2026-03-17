import type { StudentShortInfo } from '@/models'
import type { StudentBookingListResponse } from '@/models/booking'
import type { StudentClassAttendance } from '@/models/class'
import type { PaginatedResponse } from '@/models/pagination'
import type {
  AvailabilityData,
  ClassDataWithNewTutor,
  StudentSchedule,
} from '@/models/schedule'
import axios from '@/services/axios'

export async function getStudentList(): Promise<StudentShortInfo[]> {
  try {
    const response = await axios.get('/students')
    if (response.data.code === 1000) {
      return response.data.result as StudentShortInfo[]
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching student list:', error)
    throw error
  }
}
export async function getStudentsSchedule(
  studentId: string,
  fromDate: string,
  toDate: string
): Promise<StudentSchedule[]> {
  try {
    const response = await axios.get(
      `/students/schedule?studentId=${studentId}&fromDate=${fromDate}&toDate=${toDate}`
    )
    if (response.data.code === 1000) {
      return response.data.result as StudentSchedule[]
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching student schedule:', error)
    throw error
  }
}
export async function getTutorSchedule(
  tutorId: string,
  startDate: string
): Promise<AvailabilityData> {
  try {
    const response = await axios.get(
      `/students/schedule/${tutorId}?startDate=${startDate}`
    )
    if (response.data.code === 1000) {
      return response.data.result as AvailabilityData
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching tutor schedule:', error)
    throw error
  }
}
export async function getClassDetailsByID(
  classId: number
): Promise<ClassDataWithNewTutor> {
  try {
    const response = await axios.get(`/students/class?classId=${classId}`)
    if (response.data.code === 1000) {
      return response.data.result as ClassDataWithNewTutor
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching class details:', error)
    throw error
  }
}
export async function getBookingList(
  page?: number,
  size?: number,
  amount?: number,
  groupType?: 'INDIVIDUAL' | 'GROUP',
  bookingStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID',
  courseType?: 'ONLINE' | 'SELF_PACED'
): Promise<PaginatedResponse<StudentBookingListResponse>> {
  try {
    // Build query params object
    const params: Record<string, string | number> = {}

    if (page !== undefined) {
      params.page = page
    }
    if (size !== undefined) {
      params.size = size
    }
    if (amount !== undefined) {
      params.amount = amount
    }
    if (groupType) {
      params.groupType = groupType
    }
    if (bookingStatus) {
      params.bookingStatus = bookingStatus
    }
    if (courseType) {
      params.courseType = courseType
    }

    const response = await axios.get('/students/bookings', { params })

    if (response.data.code === 1000) {
      return response.data
        .result as PaginatedResponse<StudentBookingListResponse>
    }

    throw new Error(response.data.message || 'Failed to fetch booking list')
  } catch (error) {
    console.error('Error fetching booking list:', error)
    throw error
  }
}
export async function getStudentAttendance(
  classId: string
): Promise<StudentClassAttendance[]> {
  try {
    const response = await axios.get(`/students/attendance?classId=${classId}`)
    if (response.data.code === 1000) {
      return response.data.result as StudentClassAttendance[]
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching student attendance:', error)
    throw error
  }
}

export async function saveStudentPreferences(
  tagIds: number[]
): Promise<boolean> {
  try {
    const response = await axios.post('/students/preferences', { tagIds })
    return response.data.code === 1000
  } catch (error) {
    console.error('Error saving student preferences:', error)
    throw error
  }
}