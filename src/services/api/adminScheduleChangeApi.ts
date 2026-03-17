import type { PaginatedResponse } from '@/models/paging'
import type {
  ApproveScheduleChangeRequest,
  ScheduleChange,
} from '@/models/schedule'
import axios from '@/services/axios'
import type { apiResponse } from '@/models/apiResponse'
import { apiResponseCodes } from '@/constants/const'

export const fetchAllAdminScheduleChanges = async (
  status?: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED',
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<ScheduleChange>> => {
  try {
    const params: Record<string, any> = {
      page,
      size,
    }

    if (status) {
      params.status = status
    }

    const response = await axios.get<
      apiResponse<PaginatedResponse<ScheduleChange>>
    >(`/admin/schedule-change/all`, {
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
    console.error('Error fetching all admin schedule changes:', error)
    throw error
  }
}

export const fetchPendingScheduleChanges = async (
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<ScheduleChange>> => {
  try {
    const response = await axios.get<
      apiResponse<PaginatedResponse<ScheduleChange>>
    >('/admin/schedule-change/pending', {
      params: {
        page,
        size,
      },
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
    console.error('Error fetching pending schedule changes:', error)
    throw error
  }
}

export const approveScheduleChange = async (
  id: string,
  data: ApproveScheduleChangeRequest
): Promise<ScheduleChange | null> => {
  try {
    const response = await axios.post<apiResponse<ScheduleChange>>(
      `/admin/schedule-change/${id}/approve?approved=${data.approved}` +
        (data.rejectionReason ? `&rejectionReason=${data.rejectionReason}` : '')
    )

    if (
      response.data.code === apiResponseCodes.SUCCESS &&
      response.data.result
    ) {
      return response.data.result
    }
    return null
  } catch (error) {
    console.error('Error approving/rejecting schedule change:', error)
    throw error
  }
}
