import type { Syllabus } from '@/models/syllabus'

export interface Subject {
  subjectId: number
  name: string
  createdBy?: string
  createdAt?: string
  modifiedBy?: string
  modifiedAt?: string
}

export interface SubjectWithSyllabus {
  subjectId: number
  name: string
  syllabuses: Syllabus[]
}
