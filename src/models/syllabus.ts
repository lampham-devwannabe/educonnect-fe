import type { ModuleWithLessons } from './module'

export interface Syllabus {
  syllabusId: number
  subjectId: number
  level: string
  target: string
  name: string
  description: string
  status: string
  modules: ModuleWithLessons[]
  totalModules: number
  totalLessons: number
  createdBy?: string
  createdAt?: string
  modifiedBy?: string
  modifiedAt?: string
}
