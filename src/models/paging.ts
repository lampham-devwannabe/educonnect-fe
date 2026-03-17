export interface PaginatedResponse<T> {
  totalElements: number
  totalPages: number
  pageable: Pageable
  numberOfElements: number
  size: number
  content: T[]
  number: number
  sort: Sort
  first: boolean
  last: boolean
  empty: boolean
}

export interface Sort {
  unsorted: boolean
  sorted: boolean
  empty: boolean
}

export interface Pageable {
  unpaged: boolean
  paged: boolean
  pageSize: number
  pageNumber: number
  offset: number
  sort: Sort
}
