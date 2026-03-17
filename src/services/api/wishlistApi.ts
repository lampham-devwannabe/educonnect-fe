import axios from '@/services/axios'

import type { WishlistResponse } from '@/models/wishlist'

export async function fetchAllWishlist(): Promise<WishlistResponse[]> {
  try {
    const response = await axios.get('/wishlist')
    if (response.data.code === 1000) {
      return response.data.result as WishlistResponse[]
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    throw error
  }
}
export async function addToWishlist(courseId: number): Promise<void> {
  try {
    const response = await axios.post(`/wishlist/${courseId}`)
    if (response.data.code !== 1000) {
      throw new Error(response.data.message)
    }
  } catch (error) {
    throw error
  }
}
export async function removeFromWishlist(courseId: number): Promise<void> {
  try {
    const response = await axios.delete(`/wishlist/${courseId}`)
    if (response.data.code !== 1000) {
      throw new Error(response.data.message)
    }
  } catch (error) {
    throw error
  }
}
export async function isCourseInWishlist(courseId: number): Promise<boolean> {
  try {
    const response = await axios.get(`/wishlist/${courseId}/exists`)
    if (response.data.code === 1000) {
      return response.data.result as boolean
    } else {
      throw new Error(response.data.message)
    }
  } catch (error) {
    throw error
  }
}
