import axios from '@/services/axios'
import type { PaginatedResponse } from '@/models/paging'

import type {
  Course,
  CourseDetails,
  CourseReview,
  CourseSummary,
  CreateCourseRequest,
  MyCourse,
  TopCourse,
  UpdateCourseRequest,
} from '@/models/course'
import type { TutorShortInfo } from '@/models/tutorProfile'

export async function getCourseByID(id: string): Promise<CourseDetails | null> {
  try {
    const res = await axios.get(`/course/${id}`, {
      headers: {
        'x-public-route': 'true',
      },
    })
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as CourseDetails
    }
  } catch (error) {
    console.error('Error fetching course by ID:', error)
  }
  return null
}

export async function getCourseByTutorId(
  tutorId: string
): Promise<CourseSummary[] | null> {
  try {
    const res = await axios.get(`/course/by-tutor?tutorId=${tutorId}`, {
      headers: {
        'x-public-route': 'true',
      },
    })
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as CourseSummary[]
    }
  } catch (error) {
    console.error('Error fetching courses by tutor ID:', error)
  }
  return null
}

export async function fetchCourseList(
  page: number = 0,
  size: number = 10,
  sortBy: string = 'id',
  direction: 'asc' | 'desc' = 'asc',
  name?: string,
  minPrice?: number,
  maxPrice?: number,
  tutorName?: string
): Promise<PaginatedResponse<Course> | null> {
  try {
    const params: Record<string, string | number> = {
      page,
      size,
      sortBy,
      direction,
    }

    // Thêm các tham số filter nếu được cung cấp
    if (name && name.trim()) {
      params.name = name.trim()
    }
    if (minPrice !== undefined && minPrice !== null) {
      params.minPrice = minPrice
    }
    if (maxPrice !== undefined && maxPrice !== null) {
      params.maxPrice = maxPrice
    }
    if (tutorName && tutorName.trim()) {
      params.tutorName = tutorName.trim()
    }

    const res = await axios.get('/course', {
      params,
      headers: {
        'x-public-route': 'true',
      },
    })

    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as PaginatedResponse<Course>
    }

    return null
  } catch (error) {
    console.error('Error fetching course list:', error)
    return null
  }
}

export async function createCourse(
  data: CreateCourseRequest
): Promise<CourseDetails | null> {
  try {
    const res = await axios.post('/course', data)
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as CourseDetails
    }
  } catch (error) {
    console.error('Error creating course:', error)
    throw error
  }
  return null
}

export async function updateCourse(
  id: number,
  data: UpdateCourseRequest
): Promise<CourseDetails | null> {
  try {
    const res = await axios.put(`/course/${id}`, data)
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as CourseDetails
    }
  } catch (error) {
    console.error('Error updating course:', error)
    throw error
  }
  return null
}

export async function deleteCourse(id: number): Promise<boolean> {
  try {
    const res = await axios.delete(`/course/${id}`)
    return res.data.code === 1000
  } catch (error) {
    console.error('Error deleting course:', error)
    throw error
  }
}

export async function getAdminCourseList(
  page: number = 0,
  size: number = 10,
  sortBy: string = 'id',
  direction: 'asc' | 'desc' = 'asc',
  name?: string,
  minPrice?: number,
  maxPrice?:number,
  tutorName?: string,
  syllabusId?: number,
  type?: 'ONLINE' | 'SELF_PACED'
): Promise<PaginatedResponse<CourseDetails> | null> {
  try {
    const res = await axios.get('/course/admin', {
      params: {
        page,
        size,
        sortBy,
        direction,
        name,
        minPrice,
        maxPrice,
        tutorName,
        syllabusId,
        type,
      },
    })
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as PaginatedResponse<CourseDetails>
    }
  } catch (error) {
    console.error('Error fetching admin course list:', error)
  }
  return null
}

export async function getTutorsBySubject(
  subjectId: number
): Promise<TutorShortInfo[] | null> {
  try {
    const res = await axios.get(`/course/tutor/by-subject/${subjectId}`)
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as TutorShortInfo[]
    }
  } catch (error) {
    console.error('Error fetching tutors by subject:', error)
  }
  return null
}

export async function getTopCourses(limit: number = 5): Promise<TopCourse[]> {
  try {
    const res = await axios.get(`/top/courses?limit=${limit}`)
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as TopCourse[]
    }
  } catch (error) {
    console.error('Error fetching top courses:', error)
    throw error
  }
  return []
}

export async function getMyCourse(status: string = 'ALL'): Promise<MyCourse[]> {
  try {
    const res = await axios.get(`/students/my-courses?status=${status}`)
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as MyCourse[]
    }
  } catch (error) {
    console.error('Error fetching my courses:', error)
    throw error
  }
  return []
}

//----------course reivew section-----------
export async function getCourseReviewsSummary(
  courseId: number
): Promise<CourseSummary> {
  try {
    const res = await axios.get(`/course-reviews/course/${courseId}/summary`)
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as CourseSummary
    }
  } catch (error) {
    console.error('Error fetching course reviews:', error)
    throw error
  }
  return {} as CourseSummary
}

export async function getCourseReviews(
  courseId: number,
  page: number = 0,
  size: number = 5
): Promise<PaginatedResponse<CourseReview>> {
  try {
    const res = await axios.get(`/course-reviews/course/${courseId}`, {
      params: {
        page,
        size,
      },
    })
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as PaginatedResponse<CourseReview>
    } else {
      throw new Error(res.data.message)
    }
  } catch (error) {
    console.error('Error fetching course reviews:', error)
    throw error
  }
}

export async function submitCourseReview(
  courseId: number,
  rating: number,
  content: string
): Promise<boolean> {
  try {
    const res = await axios.post(`/course-reviews`, {
      courseId,
      rating,
      content,
    })
    return res.data.code === 1000
  } catch (error) {
    console.error('Error submitting course review:', error)
    throw error
  }
}

export async function updateCourseReview(
  reviewId: number,
  rating: number,
  content: string
): Promise<boolean> {
  try {
    const res = await axios.put(`/course-reviews/${reviewId}`, {
      rating,
      content,
    })
    return res.data.code === 1000
  } catch (error) {
    console.error('Error updating course review:', error)
    throw error
  }
}

export async function deleteCourseReview(reviewId: number): Promise<boolean> {
  try {
    const res = await axios.delete(`/course-reviews/${reviewId}`)
    return res.data.code === 1000
  } catch (error) {
    console.error('Error deleting course review:', error)
    throw error
  }
}

export async function getMyCourseReviews(): Promise<CourseReview[]> {
  try {
    const res = await axios.get(`/course-reviews/my-reviews`)
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as CourseReview[]
    }
  } catch (error) {
    console.error('Error fetching my course reviews:', error)
    throw error
  }
  return []
}
