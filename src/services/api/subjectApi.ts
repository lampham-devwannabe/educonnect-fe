import type { PaginatedResponse } from '@/models/paging'
import axios from '@/services/axios'
import type { Subject } from '@/models/subject'

export async function fetchSubjectList(
  page: number = 0,
  size: number = 10,
  sortBy: string = 'subjectId',
  direction: 'asc' | 'desc' = 'asc',
  name?: string
): Promise<PaginatedResponse<Subject> | undefined> {
  try {
    // Build query parameters
    const queryParams = new URLSearchParams()
    if (page !== undefined) queryParams.append('page', page.toString())
    if (size !== undefined) queryParams.append('size', size.toString())
    if (sortBy) queryParams.append('sortBy', sortBy)
    if (direction) queryParams.append('direction', direction)
    if (name) queryParams.append('name', name)
    const url = `/subjects${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
    const res = await axios.get(url)

    if (res.data.code == 1000 && res.data.result) {
      const rawData = res.data.result

      // Map the content array to Subject[]
      const mapped: Subject[] =
        rawData.content?.map((item: any) => ({
          subjectId: item.subjectId,
          name: item.name,
          description: item.description,
          status: item.status,
          createdBy: item.createdBy,
          createdAt: item.createdAt,
          modifiedBy: item.modifiedBy,
          modifiedAt: item.modifiedAt,
        })) || []

      // Return paginated response with all pagination metadata
      const paginatedResponse: PaginatedResponse<Subject> = {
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

      return paginatedResponse
    }
  } catch (error) {
    console.error('Error fetching subject data:', error)
  }
  return undefined
}

export async function fetchSubjectById(id: string): Promise<Subject | null> {
  try {
    const res = await axios.get(`/subjects/${id}`)
    if (res.data.code === 1000 && res.data.result) {
      const item = res.data.result
      const subject: Subject = {
        subjectId: item.subjectId,
        name: item.name,
        createdBy: item.createdBy,
        createdAt: item.createdAt,
        modifiedBy: item.modifiedBy,
        modifiedAt: item.modifiedAt,
      }
      return subject
    }
  } catch (error) {
    console.error('Error fetching subject by ID:', error)
  }
  return null
}

export async function createSubject(
  subjectName: string
): Promise<Subject | null> {
  try {
    const res = await axios.post('/subjects', { subjectName: subjectName })
    if (res.data.code === 1000 && res.data.result) {
      const item = res.data.result
      const subject: Subject = {
        subjectId: item.subjectId,
        name: item.name,
      }
      return subject
    }
  } catch (error) {
    console.error('Error creating subject:', error)
  }
  return null
}

export async function updateSubject(
  id: string,
  subjectName: string
): Promise<Subject | null> {
  try {
    const res = await axios.put(`/subjects/${id}`, { subjectName: subjectName })
    if (res.data.code === 1000 && res.data.result) {
      const item = res.data.result
      const subject: Subject = {
        subjectId: item.subjectId,
        name: item.name,
        createdBy: item.createdBy,
        createdAt: item.createdAt,
        modifiedBy: item.modifiedBy,
        modifiedAt: item.modifiedAt,
      }
      return subject
    }
  } catch (error) {
    console.error('Error updating subject:', error)
  }
  return null
}

export async function deleteSubject(id: string): Promise<boolean> {
  try {
    const res = await axios.delete(`/subjects/${id}`)
    return res.data.code === 1000
  } catch (error) {
    console.error('Error deleting subject:', error)
    return false
  }
}
