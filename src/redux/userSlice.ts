// src/redux/features/userSlice.ts
import type { User } from '@/models/user'
import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface UserState {
  currentUser: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

const initialState: UserState = {
  currentUser: null,
  isAuthenticated: false,
  isLoading: true,
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<any>) => {
      state.currentUser = action.payload
      state.isAuthenticated = !!action.payload
      state.isLoading = false
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    clearUser: state => {
      state.currentUser = null
      state.isAuthenticated = false
      state.isLoading = false
    },
  },
})

export const { setUser, setLoading, clearUser } = userSlice.actions
export default userSlice.reducer
