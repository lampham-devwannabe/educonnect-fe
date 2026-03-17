export interface PaginatedResponse<T> {
  content: T[]
  totalPages: number
  totalElements: number
  pageNumber: number
  pageSize: number
  numberOfElements: number
  first: boolean
  last: boolean
  empty: boolean
}
