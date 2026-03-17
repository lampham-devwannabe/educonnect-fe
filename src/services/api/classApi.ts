import type { StudentShortInfo } from '@/models'
import type {
  Class,
  ClassAttendance,
  ClassAttendanceRequest,
  ClassListResponse,
  StudentInClass,
} from '@/models/class'
import type { PaginatedResponse } from '@/models/paging'
import type { ClassData } from '@/models/schedule'
import axios from '@/services/axios'

export async function getClassDetailsByID(classId: number): Promise<ClassData> {
  try {
    const response = await axios.get(`/tutor/class?classId=${classId}`)
    if (response.data.code === 1000) {
      return response.data.result as ClassData
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching class details by ID:', error)
    throw error
  }
}
export async function getInviableList(
  classId: number
): Promise<StudentShortInfo[]> {
  try {
    const response = await axios.get(
      `/tutor/class/to-invite?classId=${classId}`
    )
    if (response.data.code === 1000) {
      return response.data.result as StudentShortInfo[]
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching class invitations:', error)
    throw error
  }
}
export async function createClass(payload: any): Promise<boolean> {
  try {
    const response = await axios.post(`/tutor/classes`, payload)
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error creating class:', error)
    throw error
  }
}
export async function invitingToClasss(
  classId: number,
  studentIds: string[]
): Promise<boolean> {
  try {
    const response = await axios.post(`/tutor/classes/invite`, {
      classId,
      studentIds,
    })
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error creating class invitation:', error)
    throw error
  }
}

export async function getClassAttendance(
  sessionId: number
): Promise<ClassAttendance[]> {
  try {
    const response = await axios.get(
      `/tutor/class/attendance?sessionId=${sessionId}`
    )
    if (response.data.code === 1000) {
      return response.data.result as ClassAttendance[]
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching class attendance:', error)
    throw error
  }
}
export async function createClassAttendance(
  classAttendance: ClassAttendanceRequest[]
): Promise<boolean> {
  try {
    const response = await axios.post(
      `/tutor/class/attendance`,
      classAttendance
    )
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error creating class attendance:', error)
    throw error
  }
}
export async function updateClassAttendance(
  classAttendance: ClassAttendanceRequest[]
): Promise<boolean> {
  try {
    const response = await axios.put(`/tutor/class/attendance`, classAttendance)
    if (response.data.code === 1000) {
      return true
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error updating class attendance:', error)
    throw error
  }
}
export async function getStudentListByClassID(
  classId: number
): Promise<StudentInClass[]> {
  try {
    const response = await axios.get(`/class/${classId}/students`)
    if (response.data.code === 1000) {
      return response.data.result as StudentInClass[]
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching student list by class ID:', error)
    throw error
  }
}
export async function getUserClasses(
  classTitle?: string,
  startDate?: string,
  endDate?: string,
  tutorName?: string
): Promise<Class[]> {
  try {
    // Build query params object
    const params: Record<string, string> = {}

    if (classTitle?.trim()) {
      params.classTitle = classTitle.trim()
    }
    if (startDate?.trim()) {
      params.startDate = startDate.trim()
    }
    if (endDate?.trim()) {
      params.endDate = endDate.trim()
    }
    if (tutorName?.trim()) {
      params.tutorName = tutorName.trim()
    }

    const response = await axios.get('/class/my-classes', { params })

    if (response.data.code === 1000) {
      return response.data.result as Class[]
    }

    throw new Error(response.data.message || 'Failed to fetch user classes')
  } catch (error) {
    console.error('Error fetching user classes:', error)
    throw error
  }
}
export async function getClassListofTutor(
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<ClassListResponse>> {
  try {
    const response = await axios.get(`/tutor/classes?page=${page}&size=${size}`)
    if (response.data.code === 1000) {
      return response.data.result as PaginatedResponse<ClassListResponse>
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error fetching classes:', error)
    throw error
  }
}
