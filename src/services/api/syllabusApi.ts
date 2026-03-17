import type { PaginatedResponse } from '@/models/paging'
import axios from '@/services/axios'
import type { Syllabus } from '@/models/syllabus'
import type { Subject, SubjectWithSyllabus } from '@/models/subject'

export async function fetchSyllabusList(
  page: number = 0,
  size: number = 10,
  sortBy: string = 'syllabusId',
  direction: 'asc' | 'desc' = 'asc',
  name?: string,
  level?: string
): Promise<PaginatedResponse<Syllabus> | undefined> {
  try {
    // Build query parameters
    const queryParams = new URLSearchParams()
    if (page !== undefined) queryParams.append('page', page.toString())

    if (size !== undefined) queryParams.append('size', size.toString())
    if (sortBy) queryParams.append('sortBy', sortBy)
    if (direction) queryParams.append('direction', direction)
    if (name) queryParams.append('name', name)
    if (level) queryParams.append('level', level)

    const url = `/syllabus${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
    const res = await axios.get(url)

    if (res.data.code == 1000 && res.data.result) {
      const rawData = res.data.result

      // Map the content array to Syllabus[]
      const mapped: Syllabus[] =
        rawData.content?.map((item: any) => ({
          syllabusId: item.syllabusId,
          subjectId: item.subjectId,
          level: item.level,
          target: item.target,
          name: item.name,
          description: item.description,
          status: item.status,
          createdBy: item.createdBy,
          createdAt: item.createdAt,
          modifiedBy: item.modifiedBy,
          modifiedAt: item.modifiedAt,
        })) || []

      // Return paginated response with all pagination metadata
      return {
        content: mapped,
        pageable: {
          paged: rawData.pageable?.paged || true,
          unpaged: rawData.pageable?.unpaged || false,
          pageNumber: rawData.pageable?.pageNumber || 0,
          pageSize: rawData.pageable?.pageSize || 10,
          sort: rawData.pageable?.sort || {
            unsorted: false,
            sorted: true,
            empty: false,
          },
          offset: rawData.pageable?.offset || 0,
        },
        totalElements: rawData.totalElements || 0,
        totalPages: rawData.totalPages || 0,
        last: rawData.last ?? false,
        size: rawData.size || 10,
        number: rawData.number || 0,
        sort: rawData.sort || { unsorted: false, sorted: true, empty: false },
        numberOfElements: rawData.numberOfElements || 0,
        first: rawData.first ?? true,
        empty: rawData.empty ?? false,
      }
    }
  } catch (error) {
    console.error('Error fetching syllabus data:', error)
  }
  return undefined
}

export async function fetchSyllabusById(id: string): Promise<Syllabus | null> {
  try {
    const res = await axios.get(`/syllabus/${id}`)
    if (res.data.code === 1000 && res.data.result) {
      const item = res.data.result
      return {
        syllabusId: item.syllabusId,
        subjectId: item.subjectId,
        level: item.level,
        target: item.target,
        name: item.name,
        description: item.description,
        status: item.status,
        modules: item.modules || [],
        totalModules: item.totalModules || 0,
        totalLessons: item.totalLessons || 0,
        createdBy: item.createdBy,
        createdAt: item.createdAt,
        modifiedBy: item.modifiedBy,
        modifiedAt: item.modifiedAt,
      }
    }
  } catch (error) {
    console.error('Error fetching syllabus by ID:', error)
  }
  return null
}

export async function createSyllabus(
  syllabusData: Partial<Syllabus>
): Promise<Syllabus | null> {
  try {
    const res = await axios.post('/syllabus', syllabusData)
    if (res.data.code === 1000 && res.data.result) {
      const item = res.data.result
      return {
        syllabusId: item.syllabusId,
        subjectId: item.subjectId,
        level: item.level,
        target: item.target,
        name: item.name,
        description: item.description,
        status: item.status,
        modules: item.modules || [],
        totalModules: item.totalModules || 0,
        totalLessons: item.totalLessons || 0,
      }
    }
  } catch (error) {
    console.error('Error creating syllabus:', error)
  }
  return null
}

export async function updateSyllabus(
  id: string,
  syllabusData: Partial<Syllabus>
): Promise<Syllabus | null> {
  try {
    const res = await axios.put(`/syllabus/${id}`, syllabusData)
    if (res.data.code === 1000 && res.data.result) {
      const item = res.data.result
      return {
        syllabusId: item.syllabusId,
        subjectId: item.subjectId,
        level: item.level,
        target: item.target,
        name: item.name,
        description: item.description,
        status: item.status,
        modules: item.modules || [],
        totalModules: item.totalModules || 0,
        totalLessons: item.totalLessons || 0,
        createdBy: item.createdBy,
        createdAt: item.createdAt,
        modifiedBy: item.modifiedBy,
        modifiedAt: item.modifiedAt,
      }
    }
  } catch (error) {
    console.error('Error updating syllabus:', error)
  }
  return null
}

export async function deleteSyllabus(id: string): Promise<boolean> {
  try {
    const res = await axios.delete(`/syllabus/${id}`)
    return res.data.code === 1000
  } catch (error) {
    console.error('Error deleting syllabus:', error)
    return false
  }
}

export async function getAllSubjects(): Promise<Subject[] | undefined> {
  try {
    const res = await axios.get('/subjects')
    if (res.data.code == 1000 && res.data.result) {
      const rawData = res.data.result
      return rawData?.map((item: any) => ({
        subjectId: item.subjectId,
        name: item.name,
      }))
    }
  } catch (error) {
    console.error('Error fetching subject data:', error)
  }
  return undefined
}

export async function getSubjectWithSyllabusLevel(): Promise<
  SubjectWithSyllabus[] | null
> {
  try {
    const res = await axios.get(`/syllabus/and-subject`, {
      headers: {
        'x-public-route': 'true',
      },
    })
    if (res.data.code === 1000 && res.data.result) {
      const rawData = res.data.result.content
      return rawData.map((item: any) => ({
        subjectId: item.subjectId,
        name: item.name,
        syllabuses: item.syllabuses.map((syllabus: any) => syllabus.level),
      }))
    }
  } catch (error) {
    console.error('Error fetching subject with level:', error)
  }
  return null
}
