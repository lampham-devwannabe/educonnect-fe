import type { PaginatedResponse } from '@/models/paging'
import axios from '@/services/axios'
import type { Tag, TagRequest } from '@/models/tag'

export const fetchTagList = async (
  page: number = 0,
  size: number = 10,
  sortBy: string = 'nameEn',
  direction: 'asc' | 'desc' = 'asc'
): Promise<PaginatedResponse<Tag> | undefined> => {
  try {
    const queryParams = new URLSearchParams()
    if (page !== undefined) queryParams.append('page', page.toString())
    if (size !== undefined) queryParams.append('size', size.toString())
    if (sortBy) queryParams.append('sortBy', sortBy)
    if (direction) queryParams.append('direction', direction)

    const url = `/tags${queryParams.toString() ? `?${queryParams.toString()}` : ''}`
    const res = await axios.get(url)

    if (res.data.code == 1000 && res.data.result) {
      const rawData = res.data.result

      const paginatedResponse: PaginatedResponse<Tag> = {
        content: rawData.content || [],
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
    console.error('Error fetching tag data:', error)
  }
  return undefined
}

export const fetchTagById = async (id: string): Promise<Tag | null> => {
  try {
    const res = await axios.get(`/tags/${id}`)
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as Tag
    }
  } catch (error) {
    console.error('Error fetching tag by ID:', error)
  }
  return null
}

export const createTag = async (tagData: TagRequest): Promise<Tag | null> => {
  try {
    const res = await axios.post('/tags', tagData)
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as Tag
    }
  } catch (error) {
    console.error('Error creating tag:', error)
  }
  return null
}

export const updateTag = async (
  id: string,
  tagData: TagRequest
): Promise<Tag | null> => {
  try {
    const res = await axios.put(`/tags/${id}`, tagData)
    if (res.data.code === 1000 && res.data.result) {
      return res.data.result as Tag
    }
  } catch (error) {
    console.error('Error updating tag:', error)
  }
  return null
}

export const deleteTag = async (id: string): Promise<boolean> => {
  try {
    const res = await axios.delete(`/tags/${id}`)
    return res.data.code === 1000
  } catch (error) {
    console.error('Error deleting tag:', error)
    return false
  }
}
