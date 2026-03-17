import axios from '@/services/axios'
import type { PaginatedResponse } from '@/models/paging'
import type { Discussion, DiscussionReply } from '@/models/discussion'

export async function getLessonDiscussionsByLessonId(
  lessonId: number,
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<Discussion>> {
  try {
    const response = await axios.get(
      `/discussions/lesson/${lessonId}?page=${page}&size=${size}`
    )
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result as PaginatedResponse<Discussion>
    } else {
      throw new Error('Failed to fetch lesson discussions')
    }
  } catch (error) {
    console.error('Error fetching lesson discussions:', error)
    throw error
  }
}

export async function createLessonDiscussion(
  lessonId: number,
  content: string
): Promise<boolean> {
  try {
    const response = await axios.post(`/discussions`, {
      lessonId,
      content,
    })
    if (response.data.code === 1000) {
      return true
    } else {
      return false
    }
  } catch (error) {
    console.error('Error creating lesson discussion:', error)
    throw error
  }
}

export async function deleteDiscussionById(
  discussionId: number
): Promise<boolean> {
  try {
    const response = await axios.delete(`/discussions/${discussionId}`)
    if (response.data.code === 1000) {
      return true
    } else {
      return false
    }
  } catch (error) {
    console.error('Error deleting discussion:', error)
    throw error
  }
}
//---------------------------------------------------------------------------
export async function createReplyToDiscussion(
  discussionId: number,
  content: string
): Promise<Discussion> {
  try {
    const response = await axios.post(`/discussions/${discussionId}/replies`, {
      discussionId,
      content,
    })
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    } else {
      throw new Error('Failed to create reply to discussion')
    }
  } catch (error) {
    console.error('Error creating reply to discussion:', error)
    throw error
  }
}

export async function deleteReplyToDiscussion(
  replyId: number
): Promise<boolean> {
  try {
    const response = await axios.delete(`/discussions/replies/${replyId}`)
    if (response.data.code === 1000) {
      return true
    } else {
      return false
    }
  } catch (error) {
    console.error('Error deleting reply to discussion:', error)
    throw error
  }
}

export async function getReplyToDiscussion(
  discussionId: number,
  page: number = 0,
  size: number = 10
): Promise<PaginatedResponse<DiscussionReply>> {
  try {
    const response = await axios.get(
      `/discussions/${discussionId}/replies?page=${page}&size=${size}`
    )
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result as PaginatedResponse<DiscussionReply>
    } else {
      throw new Error('Failed to get reply to discussion')
    }
  } catch (error) {
    console.error('Error getting reply to discussion:', error)
    throw error
  }
}
