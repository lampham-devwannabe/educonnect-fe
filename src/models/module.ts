import type { LessonSummary } from './lesson'

export interface ModuleDetail {
  moduleId: number
  syllabusId: number
  title: string
  orderNumber: number
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
}

export interface ModuleWithLessons extends ModuleDetail {
  lessons: LessonSummary[]
}
