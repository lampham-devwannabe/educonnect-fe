import { useEffect, useState, useCallback } from 'react'
import {
  MessageCircle,
  Send,
  Trash2,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/useToast'
import { useAuth } from '@/providers/AuthProvider'
import { useTranslation } from 'react-i18next'
import {
  getLessonDiscussionsByLessonId,
  createLessonDiscussion,
  deleteDiscussionById,
  createReplyToDiscussion,
  deleteReplyToDiscussion,
  getReplyToDiscussion,
} from '@/services/api/lessonDiscussion'
import type { Discussion, DiscussionReply } from '@/models/discussion'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface LessonDiscussionProps {
  lessonId: number
}

const LessonDiscussion = ({ lessonId }: LessonDiscussionProps) => {
  const { toast } = useToast()
  const { userData } = useAuth()
  const { t } = useTranslation()

  // Discussion state
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [isLoadingDiscussions, setIsLoadingDiscussions] = useState(true)
  const [discussionPage, setDiscussionPage] = useState(0)
  const [hasMoreDiscussions, setHasMoreDiscussions] = useState(false)
  const [totalDiscussions, setTotalDiscussions] = useState(0)

  // Create discussion state
  const [newDiscussion, setNewDiscussion] = useState('')
  const [isCreatingDiscussion, setIsCreatingDiscussion] = useState(false)

  // Reply state
  const [expandedDiscussions, setExpandedDiscussions] = useState<Set<number>>(
    new Set()
  )
  const [replies, setReplies] = useState<Record<number, DiscussionReply[]>>({})
  const [replyPage, setReplyPage] = useState<Record<number, number>>({})
  const [hasMoreReplies, setHasMoreReplies] = useState<Record<number, boolean>>(
    {}
  )
  const [loadingReplies, setLoadingReplies] = useState<Record<number, boolean>>(
    {}
  )
  const [newReply, setNewReply] = useState<Record<number, string>>({})
  const [isCreatingReply, setIsCreatingReply] = useState<
    Record<number, boolean>
  >({})

  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'discussion' | 'reply'
    id: number
    discussionId?: number
  } | null>(null)

  // Fetch discussions
  const fetchDiscussions = useCallback(
    async (page: number = 0) => {
      setIsLoadingDiscussions(true)
      try {
        const response = await getLessonDiscussionsByLessonId(
          lessonId,
          page,
          10
        )
        if (page === 0) {
          setDiscussions(response.content)
        } else {
          setDiscussions(prev => [...prev, ...response.content])
        }
        setHasMoreDiscussions(!response.last)
        setTotalDiscussions(response.totalElements)
        setDiscussionPage(page)
      } catch (error) {
        console.error('Error fetching discussions:', error)
        toast({
          title: t('lessonDiscussion.toast.error'),
          description: t('lessonDiscussion.toast.loadDiscussionsFailed'),
          variant: 'destructive',
        })
      } finally {
        setIsLoadingDiscussions(false)
      }
    },
    [lessonId, toast]
  )

  useEffect(() => {
    fetchDiscussions(0)
  }, [fetchDiscussions])

  // Create discussion
  const handleCreateDiscussion = async () => {
    if (!newDiscussion.trim()) return

    setIsCreatingDiscussion(true)
    try {
      await createLessonDiscussion(lessonId, newDiscussion.trim())
      setNewDiscussion('')
      await fetchDiscussions(0)
      toast({
        title: t('lessonDiscussion.toast.success'),
        description: t('lessonDiscussion.toast.discussionCreated'),
      })
    } catch (error) {
      console.error('Error creating discussion:', error)
      toast({
        title: t('lessonDiscussion.toast.error'),
        description: t('lessonDiscussion.toast.discussionCreateFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsCreatingDiscussion(false)
    }
  }

  // Fetch replies for a discussion
  const fetchReplies = useCallback(
    async (discussionId: number, page: number = 0) => {
      setLoadingReplies(prev => ({ ...prev, [discussionId]: true }))
      try {
        const response = await getReplyToDiscussion(discussionId, page, 10)
        if (page === 0) {
          setReplies(prev => ({ ...prev, [discussionId]: response.content }))
        } else {
          setReplies(prev => ({
            ...prev,
            [discussionId]: [
              ...(prev[discussionId] || []),
              ...response.content,
            ],
          }))
        }
        setHasMoreReplies(prev => ({ ...prev, [discussionId]: !response.last }))
        setReplyPage(prev => ({ ...prev, [discussionId]: page }))
      } catch (error) {
        console.error('Error fetching replies:', error)
        toast({
          title: t('lessonDiscussion.toast.error'),
          description: t('lessonDiscussion.toast.loadRepliesFailed'),
          variant: 'destructive',
        })
      } finally {
        setLoadingReplies(prev => ({ ...prev, [discussionId]: false }))
      }
    },
    [toast]
  )

  // Toggle discussion expansion
  const toggleDiscussion = (discussionId: number) => {
    const newExpanded = new Set(expandedDiscussions)
    if (newExpanded.has(discussionId)) {
      newExpanded.delete(discussionId)
    } else {
      newExpanded.add(discussionId)
      // Fetch replies if not already loaded
      if (!replies[discussionId]) {
        fetchReplies(discussionId, 0)
      }
    }
    setExpandedDiscussions(newExpanded)
  }

  // Create reply
  const handleCreateReply = async (discussionId: number) => {
    const content = newReply[discussionId]?.trim()
    if (!content) return

    setIsCreatingReply(prev => ({ ...prev, [discussionId]: true }))
    try {
      await createReplyToDiscussion(discussionId, content)
      setNewReply(prev => ({ ...prev, [discussionId]: '' }))

      // Refresh the discussion to update reply count
      await fetchDiscussions(0)

      // Refresh replies
      await fetchReplies(discussionId, 0)

      toast({
        title: t('lessonDiscussion.toast.success'),
        description: t('lessonDiscussion.toast.replyCreated'),
      })
    } catch (error) {
      console.error('Error creating reply:', error)
      toast({
        title: t('lessonDiscussion.toast.error'),
        description: t('lessonDiscussion.toast.replyCreateFailed'),
        variant: 'destructive',
      })
    } finally {
      setIsCreatingReply(prev => ({ ...prev, [discussionId]: false }))
    }
  }

  // Delete discussion or reply
  const handleDelete = async () => {
    if (!deleteTarget) return

    try {
      if (deleteTarget.type === 'discussion') {
        await deleteDiscussionById(deleteTarget.id)
        await fetchDiscussions(0)
        toast({
          title: t('lessonDiscussion.toast.success'),
          description: t('lessonDiscussion.toast.discussionDeleted'),
        })
      } else {
        await deleteReplyToDiscussion(deleteTarget.id)
        if (deleteTarget.discussionId) {
          await fetchReplies(deleteTarget.discussionId, 0)
          await fetchDiscussions(0) // Refresh to update reply count
        }
        toast({
          title: t('lessonDiscussion.toast.success'),
          description: t('lessonDiscussion.toast.replyDeleted'),
        })
      }
    } catch (error) {
      console.error('Error deleting:', error)
      toast({
        title: t('lessonDiscussion.toast.error'),
        description:
          deleteTarget.type === 'discussion'
            ? t('lessonDiscussion.toast.discussionDeleteFailed')
            : t('lessonDiscussion.toast.replyDeleteFailed'),
        variant: 'destructive',
      })
    } finally {
      setDeleteDialogOpen(false)
      setDeleteTarget(null)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return t('lessonDiscussion.timeAgo.justNow')
    if (diffMins < 60)
      return t('lessonDiscussion.timeAgo.minutesAgo', {
        count: diffMins,
        count_plural:
          diffMins > 1
            ? t('lessonDiscussion.timeAgo.minutesAgo_other')
            : t('lessonDiscussion.timeAgo.minutesAgo_one'),
      })
    if (diffHours < 24)
      return t('lessonDiscussion.timeAgo.hoursAgo', {
        count: diffHours,
        count_plural:
          diffHours > 1
            ? t('lessonDiscussion.timeAgo.hoursAgo_other')
            : t('lessonDiscussion.timeAgo.hoursAgo_one'),
      })
    if (diffDays < 7)
      return t('lessonDiscussion.timeAgo.daysAgo', {
        count: diffDays,
        count_plural:
          diffDays > 1
            ? t('lessonDiscussion.timeAgo.daysAgo_other')
            : t('lessonDiscussion.timeAgo.daysAgo_one'),
      })
    return date.toLocaleDateString()
  }

  // Get user initials for avatar
  const getInitials = (username: string) => {
    return username
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <MessageCircle className="h-5 w-5 text-primary" />
          <span>{t('lessonDiscussion.title')}</span>
          {totalDiscussions > 0 && (
            <Badge variant="secondary" className="ml-auto font-normal">
              {totalDiscussions} {totalDiscussions === 1 ? t('lessonDiscussion.showReplies_one') : t('lessonDiscussion.showReplies_other')}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Create Discussion Form */}
        {userData && (
          <div className="flex gap-3">
            {/* User Avatar */}
            <div className="flex-shrink-0">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                {getInitials(userData.username || 'U')}
              </div>
            </div>
            {/* Input Area */}
            <div className="flex-1 space-y-2">
              <Textarea
                placeholder={t('lessonDiscussion.placeholder')}
                value={newDiscussion}
                onChange={e => setNewDiscussion(e.target.value)}
                className="min-h-[80px] resize-none border-muted-foreground/20 focus:border-primary/50"
              />
              <div className="flex justify-end">
                <Button
                  onClick={handleCreateDiscussion}
                  disabled={!newDiscussion.trim() || isCreatingDiscussion}
                  size="sm"
                  className="gap-2"
                >
                  {isCreatingDiscussion ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t('lessonDiscussion.posting')}
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      {t('lessonDiscussion.postButton')}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Divider */}
        {userData && discussions.length > 0 && (
          <div className="border-t" />
        )}

        {/* Discussions List */}
        <div className="space-y-4">
          {isLoadingDiscussions && discussionPage === 0 ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : discussions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground text-sm">
                {t('lessonDiscussion.emptyState')}
              </p>
            </div>
          ) : (
            <>
              {discussions.map(discussion => (
                <div
                  key={discussion.id}
                  className="group border rounded-lg p-4 hover:border-muted-foreground/30 transition-colors"
                >
                  {/* Discussion Header */}
                  <div className="flex gap-3">
                    {/* Avatar */}
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-xs font-medium">
                        {getInitials(discussion.username)}
                      </div>
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-sm">
                            {discussion.username}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(discussion.createdAt)}
                          </span>
                        </div>
                        {userData?.username === discussion.username && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setDeleteTarget({
                                type: 'discussion',
                                id: discussion.id,
                              })
                              setDeleteDialogOpen(true)
                            }}
                            className="h-7 w-7 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                      <p className="text-sm mt-1.5 whitespace-pre-wrap text-foreground/90">
                        {discussion.content}
                      </p>

                      {/* Reply Toggle */}
                      <div className="mt-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleDiscussion(discussion.id)}
                          className="gap-1.5 text-xs text-muted-foreground hover:text-foreground h-7 px-2 -ml-2"
                        >
                          {expandedDiscussions.has(discussion.id) ? (
                            <>
                              <ChevronUp className="h-3.5 w-3.5" />
                              {t('lessonDiscussion.hideReplies')}
                            </>
                          ) : (
                            <>
                              <ChevronDown className="h-3.5 w-3.5" />
                              {discussion.replyCount > 0
                                ? t('lessonDiscussion.showReplies', {
                                  count: discussion.replyCount,
                                  count_plural:
                                    discussion.replyCount === 1
                                      ? t('lessonDiscussion.showReplies_one')
                                      : t('lessonDiscussion.showReplies_other'),
                                })
                                : t('lessonDiscussion.reply')}
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Replies Section */}
                  {expandedDiscussions.has(discussion.id) && (
                    <div className="mt-4 ml-11 space-y-3">
                      {/* Reply Form */}
                      {userData && (
                        <div className="flex gap-2.5">
                          <div className="flex-shrink-0">
                            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium">
                              {getInitials(userData.username || 'U')}
                            </div>
                          </div>
                          <div className="flex-1 space-y-2">
                            <Textarea
                              placeholder={t('lessonDiscussion.replyPlaceholder')}
                              value={newReply[discussion.id] || ''}
                              onChange={e =>
                                setNewReply(prev => ({
                                  ...prev,
                                  [discussion.id]: e.target.value,
                                }))
                              }
                              className="min-h-[60px] resize-none text-sm border-muted-foreground/20"
                            />
                            <div className="flex justify-end">
                              <Button
                                size="sm"
                                onClick={() => handleCreateReply(discussion.id)}
                                disabled={
                                  !newReply[discussion.id]?.trim() ||
                                  isCreatingReply[discussion.id]
                                }
                                className="gap-1.5 h-7 text-xs"
                              >
                                {isCreatingReply[discussion.id] ? (
                                  <>
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                    {t('lessonDiscussion.posting')}
                                  </>
                                ) : (
                                  <>
                                    <Send className="h-3 w-3" />
                                    {t('lessonDiscussion.reply')}
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Replies List */}
                      {loadingReplies[discussion.id] &&
                        !replies[discussion.id] ? (
                        <div className="flex items-center justify-center py-4">
                          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                        </div>
                      ) : (
                        <>
                          {replies[discussion.id]?.map(reply => (
                            <div
                              key={reply.id}
                              className="group/reply flex gap-2.5"
                            >
                              {/* Reply Avatar */}
                              <div className="flex-shrink-0">
                                <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-muted-foreground text-xs font-medium">
                                  {getInitials(reply.username)}
                                </div>
                              </div>
                              {/* Reply Content */}
                              <div className="flex-1 bg-muted/40 rounded-lg px-3 py-2">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-xs">
                                      {reply.username}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {formatDate(reply.createdAt)}
                                    </span>
                                  </div>
                                  {userData?.username === reply.username && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => {
                                        setDeleteTarget({
                                          type: 'reply',
                                          id: reply.id,
                                          discussionId: discussion.id,
                                        })
                                        setDeleteDialogOpen(true)
                                      }}
                                      className="h-6 w-6 text-muted-foreground hover:text-destructive opacity-0 group-hover/reply:opacity-100 transition-opacity"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  )}
                                </div>
                                <p className="text-sm mt-1 whitespace-pre-wrap">
                                  {reply.content}
                                </p>
                              </div>
                            </div>
                          ))}

                          {/* Load More Replies */}
                          {hasMoreReplies[discussion.id] && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                fetchReplies(
                                  discussion.id,
                                  (replyPage[discussion.id] || 0) + 1
                                )
                              }
                              disabled={loadingReplies[discussion.id]}
                              className="w-full text-xs h-8 text-muted-foreground"
                            >
                              {loadingReplies[discussion.id] ? (
                                <>
                                  <Loader2 className="h-3 w-3 animate-spin mr-1.5" />
                                  {t('lessonDiscussion.loading')}
                                </>
                              ) : (
                                t('lessonDiscussion.loadMoreReplies')
                              )}
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* Load More Discussions */}
              {hasMoreDiscussions && (
                <Button
                  variant="outline"
                  onClick={() => fetchDiscussions(discussionPage + 1)}
                  disabled={isLoadingDiscussions}
                  className="w-full"
                >
                  {isLoadingDiscussions ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      {t('lessonDiscussion.loading')}
                    </>
                  ) : (
                    t('lessonDiscussion.loadMoreDiscussions')
                  )}
                </Button>
              )}
            </>
          )}
        </div>
      </CardContent>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('lessonDiscussion.deleteDialog.title')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('lessonDiscussion.deleteDialog.description', {
                type:
                  deleteTarget?.type === 'discussion'
                    ? t('lessonDiscussion.deleteDialog.discussion')
                    : t('lessonDiscussion.deleteDialog.reply'),
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t('lessonDiscussion.deleteDialog.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t('lessonDiscussion.deleteDialog.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}

export default LessonDiscussion
