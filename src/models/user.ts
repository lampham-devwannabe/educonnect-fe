export interface User {
  userId: string
  username: string
  email: string
  firstName: string
  lastName: string
  phoneNumber: string
  address?: string
  dob?: Date
  roleName?: string
  loginType?: string
  createdBy?: string
  createdAt?: Date
  modifiedAt?: Date
  modifiedBy?: string
  isDeleted?: boolean
  point?: number
  avatar?: string
  gender?: string
  about?: string
  country?: string
  languages?: string[]
  hourlyRate?: number
  token?: string
  role?: string
}

export interface Package {
  title: string
  price: number
  short_description: string
  services: string[]
}

export interface Enrollment {
  _id: string
  tutor: User
  user: User
  package: Package
  startDate: string
  endDate: string
}

export interface CreateUserRequest {
  username: string
  email: string
  password: string
  firstName: string
  lastName: string
  phoneNumber?: string
  address?: string
  dob?: string
  loginType?: string
  roleName: string
}

export interface UpdateUserRequest {
  username?: string
  email?: string
  password?: string
  firstName?: string
  lastName?: string
  phoneNumber?: string
  address?: string
  dob?: string
  loginType?: string
  roleName?: string
}

export interface Role {
  name: string
  description: string
  permissions?: string[]
}
export interface UserShortInfo {
  userId: string
  username?: string
  firstName: string
  lastName: string
  avatar: string
  email?: string
}
export interface StudentShortInfo {
  userId: string
  name: string
  email: string
}
