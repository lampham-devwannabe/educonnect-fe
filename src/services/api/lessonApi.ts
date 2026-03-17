import axios from '@/services/axios'
import type { PaginatedResponse } from '@/models/paging'
import type { LessonDetail } from '@/models/lesson.ts'

export async function getLessonById(lessonId: number): Promise<LessonDetail> {
  try {
    const response = await axios.get(`/lessons/${lessonId}`)
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    } else throw new Error('Failed to fetch lesson details')
  } catch (error) {
    console.error('Error fetching lesson details:', error)
    throw error
  }
}

export async function updateLesson(
  lessonId: number,
  syllabusId: number,
  moduleId: number,
  title: string,
  description: string,
  orderNumber: number,
  durationMinutes: number,
  objectives: string,
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
): Promise<boolean> {
  try {
    const response = await axios.put(`/lessons/${lessonId}`, {
      syllabusId,
      moduleId,
      title,
      description,
      orderNumber,
      durationMinutes,
      objectives,
      status,
    })
    if (response.data.code === 1000) {
      return true
    } else {
      return false
    }
  } catch (error) {
    console.error('Error updating lesson status:', error)
    throw error
  }
}

export async function deleteLesson(lessonId: number): Promise<boolean> {
  try {
    const response = await axios.delete(`/lessons/${lessonId}`)
    if (response.data.code === 1000) {
      return true
    } else {
      return false
    }
  } catch (error) {
    console.error('Error deleting lesson:', error)
    throw error
  }
}

export async function createLesson(
  syllabusId: number,
  moduleId: number,
  title: string,
  description: string,
  orderNumber: number,
  durationMinutes: number,
  objectives: string,
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
): Promise<LessonDetail> {
  try {
    const response = await axios.post('/lessons', {
      syllabusId,
      moduleId,
      title,
      description,
      orderNumber,
      durationMinutes,
      objectives,
      status,
    })
    if (response.data.code === 1000) {
      return response.data.result
    } else {
      throw new Error('Failed to create lesson')
    }
  } catch (error) {
    console.error('Error creating lesson:', error)
    throw error
  }
}
export async function reorderLesson(
  lessonId: number,
  orderNumber: number
): Promise<LessonDetail> {
  try {
    const response = await axios.put(
      `/lessons/${lessonId}/reorder?orderNumber=${orderNumber}`
    )
    if (response.data.code === 1000) {
      return response.data.result
    } else {
      throw new Error('Failed to reorder lesson')
    }
  } catch (error) {
    console.error('Error reordering lesson:', error)
    throw error
  }
}
export async function getLessonsByModule(
  moduleId: number
): Promise<LessonDetail[]> {
  try {
    const response = await axios.get(`/lessons/modules/${moduleId}`)
    if (response.data.code === 1000) {
      return response.data.result.content
    } else {
      throw new Error('Failed to fetch lessons by module')
    }
  } catch (error) {
    console.error('Error fetching lessons by module:', error)
    throw error
  }
}

export async function getLessonsByModulePaginated(
  moduleId: number,
  page: number = 0,
  size: number = 10,
  sortBy: string = 'orderNumber',
  direction: 'asc' | 'desc' = 'asc'
): Promise<PaginatedResponse<LessonDetail>> {
  try {
    const queryParams = new URLSearchParams()
    queryParams.append('page', page.toString())
    queryParams.append('size', size.toString())
    queryParams.append('sortBy', sortBy)
    queryParams.append('direction', direction)

    const response = await axios.get(
      `/lessons/modules/${moduleId}?${queryParams.toString()}`
    )
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    } else {
      throw new Error('Failed to fetch lessons by module')
    }
  } catch (error) {
    console.error('Error fetching lessons by module:', error)
    throw error
  }
}
