import axios from '@/services/axios'
import type { PaginatedResponse } from '@/models/pagination'
import type {
  CreateUserRequest,
  UpdateUserRequest,
  User as UserResponse,
} from '@/models/user'
import { uploadImage } from '@/services/api/imageUploadApi'

/**
 * Create a new user
 */
export const createUser = async (
  userData: CreateUserRequest,
  avatarFile?: File
): Promise<UserResponse> => {
  // If avatar file is provided, upload it first
  let avatarUrl: string | undefined
  if (avatarFile) {
    avatarUrl = await uploadImage(avatarFile)
  }

  // Add avatar URL to user data if uploaded
  const userDataWithAvatar = avatarUrl
    ? { ...userData, avatar: avatarUrl }
    : userData

  const response = await axios.post('/users', userDataWithAvatar)

  if (response.data.code !== 1000) {
    throw new Error(response.data.message || 'Failed to create user')
  }

  return response.data.result
}

/**
 * Update an existing user
 */
export const updateUser = async (
  userId: string,
  userData: UpdateUserRequest,
  avatarFile?: File
): Promise<UserResponse> => {
  let avatarUrl: string | undefined
  if (avatarFile) {
    avatarUrl = await uploadImage(avatarFile)
  }

  const userDataWithAvatar = avatarUrl
    ? { ...userData, avatar: avatarUrl }
    : userData

  const response = await axios.put(`/users/${userId}`, userDataWithAvatar)

  if (response.data.code !== 1000) {
    throw new Error(response.data.message || 'Failed to update user')
  }

  return response.data.result
}

/**
 * Toggle user deletion status (soft delete/enable)
 */
export const toggleUserStatus = async (userId: string): Promise<void> => {
  const response = await axios.delete(`/users/${userId}`)

  if (response.data.code !== 1000) {
    throw new Error(response.data.message || 'Failed to toggle user status')
  }
}

/**
 * Get user by ID
 */
export const getUserById = async (userId: string): Promise<UserResponse> => {
  const response = await axios.get(`/users/${userId}`)

  if (response.data.code !== 1000) {
    throw new Error(response.data.message || 'Failed to fetch user')
  }

  return response.data.result
}

/**
 * Get all users with pagination
 */
export const getUsers = async (params?: {
  page?: number
  size?: number
  sortBy?: string
  direction?: string
  firstName?: string
  lastName?: string
  phoneNumber?: string
  roleName?: string
  email?: string
}): Promise<PaginatedResponse<UserResponse>> => {
  const response = await axios.get('/users', {
    params,
  })

  if (response.data.code !== 1000) {
    throw new Error(response.data.message || 'Failed to fetch users')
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
