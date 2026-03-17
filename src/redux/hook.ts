// src/redux/hooks.ts
import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from 'react-redux'

import type { RootState, AppDispatch } from './store'

export const useAppDispatch = () => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector

// Custom hook để kiểm tra role
export const useUserRole = () => {
  const { currentUser } = useAppSelector(state => state.user)

  return {
    userInfo: currentUser,
  }
}
