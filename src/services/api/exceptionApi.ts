import { apiResponseCodes } from '@/constants/const'
import type { apiResponse } from '@/models/apiResponse'
import type {
  ExceptionData,
  ApproveExceptionRequest,
  ExceptionRequest,
  ExceptionListResponse,
} from '@/models/exception'
import type { PaginatedResponse } from '@/models/paging'
import axios from '@/services/axios'

//------ Exception Management API for Admin --------------

export const fetchAllAdminExceptions = async (
  status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED',
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<ExceptionData>> => {
  try {
    const params: Record<string, any> = {
      page,
      size,
    }

    if (status) {
      params.status = status
    }

    const response = await axios.get<
      apiResponse<PaginatedResponse<ExceptionData>>
    >(`/admin/exceptions/all`, {
      params,
    })

    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result
    ) {
      return response.data.result
    }
    return {
      content: [],
      totalPages: 0,
      totalElements: 0,
      size: 0,
      number: 0,
      pageable: {
        unpaged: true,
        paged: true,
        pageSize: 0,
        pageNumber: 0,
        offset: 0,
        sort: {
          unsorted: true,
          sorted: true,
          empty: true,
        },
      },
      numberOfElements: 0,
      first: true,
      last: true,
      empty: true,
      sort: {
        unsorted: true,
        sorted: true,
        empty: true,
      },
    }
  } catch (error) {
    console.error('Error fetching all admin exceptions:', error)
    throw error
  }
}

export const fetchPendingExceptions = async (
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<ExceptionData>> => {
  try {
    const response = await axios.get<
      apiResponse<PaginatedResponse<ExceptionData>>
    >('/admin/exceptions/pending', {
      params: {
        page,
        size,
      },
    })

    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result
    ) {
      return response.data.result as PaginatedResponse<ExceptionData>
    }
    return {
      content: [],
      totalPages: 0,
      totalElements: 0,
      size: 0,
      number: 0,
      pageable: {
        unpaged: true,
        paged: true,
        pageSize: 0,
        pageNumber: 0,
        offset: 0,
        sort: {
          unsorted: true,
          sorted: true,
          empty: true,
        },
      },
      numberOfElements: 0,
      first: true,
      last: true,
      empty: true,
      sort: {
        unsorted: true,
        sorted: true,
        empty: true,
      },
    }
  } catch (error) {
    console.error('Error fetching pending exceptions:', error)
    throw error
  }
}

export const approveException = async (
  data: ApproveExceptionRequest
): Promise<ExceptionData | null> => {
  try {
    const response = await axios.post<apiResponse<ExceptionData>>(
      '/admin/exceptions/approve',
      data
    )

    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result
    ) {
      return response.data.result as ExceptionData
    }
    return null
  } catch (error) {
    console.error('Error approving/rejecting exception:', error)
    throw error
  }
}
//------ Exception Management API for tutor --------------

export const fetchTutorExceptions = async (
  status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED'
): Promise<ExceptionData[]> => {
  try {
    const params = status ? `?status=${status}` : ''
    const response = await axios.get<apiResponse<ExceptionListResponse>>(
      `/tutor/exceptions${params}`
    )

    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result?.exceptions
    ) {
      return response.data.result?.exceptions
    }
    return []
  } catch (error) {
    console.error('Error fetching tutor exceptions:', error)
    throw error
  }
}

export const createException = async (
  data: ExceptionRequest
): Promise<ExceptionData | null> => {
  try {
    const response = await axios.post('/tutor/exceptions', data)

    if (response.data.code === apiResponseCodes.SUCCESS) {
      return response.data.result
    }
    return null
  } catch (error: any) {
    console.error('Error creating exception:', error)
    throw error
  }
}

export const updateException = async (
  exceptionId: number,
  data: { reason: string }
): Promise<boolean> => {
  try {
    const response = await axios.put<{
      code: number
      message: string
    }>(`/tutor/exceptions?exceptionId=${exceptionId}`, data)

    return response.data.code === apiResponseCodes.SUCCESS
  } catch (error) {
    console.error('Error updating exception:', error)
    throw error
  }
}

// Delete/Cancel exception
export const deleteException = async (
  exceptionId: number
): Promise<boolean> => {
  try {
    const response = await axios.delete<{
      code: number
      message: string
    }>(`/tutor/exceptions?exceptionId=${exceptionId}`)

    return response.data.code === apiResponseCodes.SUCCESS
  } catch (error) {
    console.error('Error deleting exception:', error)
    throw error
  }
}
