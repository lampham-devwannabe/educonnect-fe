export interface LessonSummary {
  lessonId: number
  title: string
  orderNumber: number
  durationMinutes: number
}

export interface LessonDetail {
  lessonId: number
  syllabusId: number
  moduleId: number
  title: string
  description: string
  orderNumber: number
  durationMinutes: number
  objectives: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
}
