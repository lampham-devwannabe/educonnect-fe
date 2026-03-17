import { apiResponseCodes } from '@/constants/const'
import axios from '@/services/axios'

import type {
  AvailabilityData,
  ClassData,
  MeetUrlResponse,
  ScheduleChange,
} from '@/models/schedule'

import type { SearchFilters } from '@/services/interactionLogger'
import type {
  SearchTutorRequest,
  SearchTutorResponse,
  TutorData,
  TutorDetails,
} from '@/models/tutorProfile'

import type {
  TeacherClassExamResponse,
  StudentExamListItemResponse,
} from '@/models/tutorReport'

import type { apiResponse } from '@/models/apiResponse'
import type { PaginatedResponse } from '@/models/pagination'
import type { TutorBookingRequest } from '@/models/booking'

export async function fetchTutors(): Promise<TutorData[]> {
  try {
    const data = await axios.get(`/search/tutors-mock`)
    const rawData = data.data.result

    const mapped: TutorData[] = rawData?.map((item: any) => ({
      _id: item.id,
      name: item.tutorName,
      image: item.avatar,
      rating: item.rating,
      reviews: item.reviewCount,
      hourlyRate: item.hourlyRate,
      country: '',
      desc: item.desc,
      bio: item.bio,
      studentCount: item.studentCount,
    }))
    return mapped
  } catch (error) {
    console.error('Error fetching user data:', error)
  }
  return []
}

export async function fetchWeeklyScheduleData(
  startDate: string
): Promise<ClassData[]> {
  try {
    const response = await axios.get(
      `/tutor/classes-session?startDate=${startDate}`
    )
    if (response.data.code !== apiResponseCodes.SUCCESS) {
      throw new Error(response.data.message)
    }
    return response.data.result
  } catch (error) {
    console.error('Error fetching weekly schedule data:', error)
    return []
  }
}

export async function fetchWeeklyAvailabilityData(
  startDate: string
): Promise<AvailabilityData | null> {
  try {
    const response = await axios.get(
      `/tutor/availability?startDate=${startDate}`
    )
    if (response.data.code !== apiResponseCodes.SUCCESS) {
      throw new Error(response.data.message)
    }
    return response.data.result
  } catch (error) {
    console.error('Error fetching availability data:', error)
    return null
  }
}
export async function updateWeeklyAvailabilityData(
  availabilityData: any
): Promise<boolean> {
  try {
    const response = await axios.put(`/tutor/availability`, availabilityData)
    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result
    ) {
      return true
    }
  } catch (error) {
    console.error('Error updating availability data:', error)
  }
  return false
}

export async function getScheduleChanges(
  status?: string,
  startDate?: string
): Promise<ScheduleChange[]> {
  try {
    const response = await axios.get(
      `/tutor/schedule-changes?${status ? `status=${status}` : ''}&startDate=${startDate}`
    )
    if (response.data.code !== apiResponseCodes.SUCCESS) {
      throw new Error(response.data.message)
    }
    return response.data.result
  } catch (error) {
    console.error('Error fetching schedule changes:', error)
    return []
  }
}
export async function createScheduleChange(
  sessionId: number,
  oldDate: string,
  newDate: string,
  newSlot: number,
  content: string
): Promise<boolean> {
  try {
    const response = await axios.post(`/tutor/schedule-changes`, {
      sessionId,
      oldDate,
      newDate,
      newSlot,
      content,
    })
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return true
    }
  } catch (error) {
    console.error('Error creating schedule change:', error)
    throw error
  }
  return false
}

export async function UpdateScheduleChange(
  changeId: number,
  sessionId: number,
  oldDate: string,
  newDate: string,
  newSlot: number,
  content: string
): Promise<boolean> {
  try {
    const response = await axios.put(`/tutor/schedule-changes/${changeId}`, {
      sessionId,
      oldDate,
      newDate,
      newSlot,
      content,
    })
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return true
    }
  } catch (error) {
    console.error('Error responding to schedule change:', error)
  }
  return false
}
export async function deleteScheduleChange(changeId: number): Promise<boolean> {
  try {
    const response = await axios.delete(`/tutor/schedule-changes/${changeId}`)
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return true
    }
  } catch (error) {
    console.error('Error deleting schedule change:', error)
  }
  return false
}

export async function searchTutor(
  filters: SearchFilters,
  page: number = 0,
  size: number = 10,
  sessionId: string,
  userId?: string
): Promise<SearchTutorResponse | null> {
  try {
    // Convert time string to minutes
    const timeToMinutes = (timeString: string): number => {
      const [hours, minutes] = timeString.split(':').map(Number)
      return hours * 60 + minutes
    }

    // Format availabilities
    const formattedAvailabilities =
      filters.availability?.map(avail => ({
        day: avail.day,
        start: timeToMinutes(avail.startTime),
        end: timeToMinutes(avail.endTime),
      })) || []

    const requestBody: SearchTutorRequest = {
      sessionId,
      userId,
      query: filters.query || '',
      subject: filters.subject || '',
      level: filters.levels || [],
      rating: filters.rating || 0,
      lowestPrice: filters.price?.min || 0,
      highestPrice: filters.price?.max || 0,
      availabilities: formattedAvailabilities,
      styles: filters.tags || [],
      page,
      size,
    }

    const response = await axios.post(`/search/tutors`, requestBody)

    if (response.data.code !== apiResponseCodes.SUCCESS) {
      throw new Error(response.data.message)
    }

    const result = response.data.result

    return {
      tutors: result.tutors,
      pagination: result.pagination || {
        page,
        size,
        totalElements: 0,
        totalPages: 0,
      },
      timeTaken: result.timeTaken || 0,
      query: result.query || '',
      filters: result.filters || [],
    }
  } catch (error) {
    console.error('Error searching tutors:', error)
    return null
  }
}

export async function fetchTutorDetails(
  tutorId: string
): Promise<TutorDetails | null> {
  try {
    const response = await axios.get(
      `/students/tutor-profile?profileId=${tutorId}`,
      {
        headers: {
          'x-public-route': 'true',
        },
      }
    )
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result
    }
  } catch (error) {
    console.error('Error fetching tutor details:', error)
  }
  return null
}
export async function searchTutorForGuest(
  subject: string,
  page: number = 0,
  size: number = 10
): Promise<SearchTutorResponse | null> {
  try {
    const response = await axios.get(
      `/search/tutors/by-subject?subject=${subject}&page=${page}&size=${size}`,
      {
        headers: {
          'x-public-route': 'true',
        },
      }
    )
    if (response.data.code !== apiResponseCodes.SUCCESS) {
      throw new Error(response.data.message)
    }

    const result = response.data.result
    return {
      tutors: result.tutors,
      pagination: result.pagination || {
        page,
        size,
        totalElements: 0,
        totalPages: 0,
      },
      timeTaken: result.timeTaken || 0,
      query: result.query || '',
      filters: result.filters || [],
    }
  } catch (error) {
    console.error('Error searching tutors for guest:', error)
    return null
  }
}

export async function getTeacherClassExamReports(
  classId: number,
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<TeacherClassExamResponse> | null> {
  try {
    const response = await axios.get<
      apiResponse<PaginatedResponse<TeacherClassExamResponse>>
    >(`/tutor/teacher-report/class/${classId}/exams?page=${page}&size=${size}`)

    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result || null
    }
    return null
  } catch (error) {
    console.error('Error fetching teacher class exam reports:', error)
    return null
  }
}

export async function getStudentExamListInClass(
  classId: number,
  studentId: string,
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<StudentExamListItemResponse> | null> {
  try {
    const response = await axios.get<
      apiResponse<PaginatedResponse<StudentExamListItemResponse>>
    >(
      `/tutor/student-report/class/${classId}/student/${studentId}/exams?page=${page}&size=${size}`
    )

    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result || null
    }
    return null
  } catch (error) {
    console.error('Error fetching student exam list:', error)
    return null
  }
}

export async function getMeetUrl(
  sessionId: number,
  topic: string,
  startTime: string,
  duration: number,
  password: string
): Promise<MeetUrlResponse | null> {
  try {
    const response = await axios.post(`/tutor/meet-url`, {
      sessionId,
      topic,
      startTime,
      duration,
      password,
    })
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result as MeetUrlResponse
    }
    return null
  } catch (error) {
    console.error('Error fetching meet URL:', error)
    return null
  }
}

export async function tutorBookingMissing(): Promise<TutorBookingRequest[]> {
  try {
    const response = await axios.get(`/tutor/booking/missing`)
    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result as TutorBookingRequest[]
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    console.error('Error checking tutor booking missing:', error)
    throw error
  }
}
