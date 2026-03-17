import axios from '@/services/axios'
import type { PaginatedResponse } from '@/models/pagination'
import type { Role } from '@/models/user'

export const getRoles = async (params?: {
  page?: number
  size?: number
  sortBy?: string
  direction?: string
}): Promise<PaginatedResponse<Role>> => {
  const response = await axios.get('/roles', {
    params,
  })

  if (response.data.code !== 1000) {
    throw new Error(response.data.message || 'Failed to fetch roles')
  }

  const result = response.data.result

  return {
    content: result.content,
    totalPages: result.totalPages,
    totalElements: result.totalElements,
    pageNumber: result.number,
    pageSize: result.size,
    numberOfElements: result.numberOfElements,
    first: result.first,
    last: result.last,
    empty: result.empty,
  }
}
