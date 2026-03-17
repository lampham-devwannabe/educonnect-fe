import axios from '@/services/axios'

export interface LessonProgressResponse {
  lessonId: number
  lessonTitle: string
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'SKIPPED'
  optionalLesson: boolean
  result?: string
  lastAccessedAt?: string
  completedAt?: string
}

export interface CourseProgressResponse {
  enrollmentId: number
  courseProgressId: number
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'DROPPED'
  totalLessons: number
  completedLessons: number
  progressPercentage: number
  startedAt?: string
  completedAt?: string
  lessons: LessonProgressResponse[]
}

export interface UpdateLessonProgressRequest {
  enrollmentId: number
  lessonId: number
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'SKIPPED'
  result?: string
  skipOptional?: boolean
}

export const progressService = {
  async getCourseProgress(
    enrollmentId: number
  ): Promise<CourseProgressResponse> {
    // Add timestamp to prevent caching
    const timestamp = new Date().getTime()
    const { data } = await axios.get(
      `/progress/enrollments/${enrollmentId}?_t=${timestamp}`
    )
    return data.result
  },

  async getLessonProgresses(
    enrollmentId: number
  ): Promise<LessonProgressResponse[]> {
    // Add timestamp to prevent caching
    const timestamp = new Date().getTime()
    const { data } = await axios.get(
      `/progress/enrollments/${enrollmentId}/lessons?_t=${timestamp}`
    )
    return data.result
  },

  async updateLessonProgress(
    request: UpdateLessonProgressRequest
  ): Promise<void> {
    await axios.put('/progress/lessons', request)
  },
}
