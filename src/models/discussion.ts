export interface Discussion {
  id: number
  lessonId: number
  content: string
  username: string
  createdAt: string
  replyCount: number
}

export interface DiscussionReply {
  id: number
  discussionId: number
  content: string
  username: string
  createdAt: string
}
