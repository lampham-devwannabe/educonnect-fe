export interface apiResponse<T> {
  code: number
  message: string
  result?: T
}
