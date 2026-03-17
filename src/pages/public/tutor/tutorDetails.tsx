import React, { useEffect, useState, Suspense } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  Star,
  MessageSquare,
  CheckCircle,
  Send,
  Calendar,
  Users,
  BookOpen,
  Briefcase,
  ArrowLeft,
  Video,
  User,
  Tag,
  Book,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

import { Card, CardContent } from '@/components/ui/card'

import { Skeleton } from '@/components/ui/skeleton'
import TutorReviews from './review'
import { TutorScheduleComponent } from '@/components/tutorSchedule'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { fetchTutorDetails } from '@/services/api/tutorApi'
import type { TutorDetails } from '@/models/tutorProfile'
import { getCourseByTutorId } from '@/services/api/courseApi'
import type { CourseSummary } from '@/models/course'
import { formatVND } from '@/utils/formatCurrency'
import { useTranslation } from 'react-i18next'
import type { RootState } from '@/redux/store'
import { useToast } from '@/hooks/useToast'
import { roles } from '@/constants/const'
import { Badge } from '@/components/ui/badge'
import { GraduationCap } from 'lucide-react'
import { generateConversationId, formatUserName } from '@/utils/chatHelpers'
import { chatService } from '@/services/chatService'
import {
  logViewEvent,
  logClickEvent,
  getSearchContextData,
  updateSearchSession,
} from '@/services/interactionLogger'

function TutorComponent(): React.ReactElement {
  const navigate = useNavigate()
  const { id: tutorId } = useParams<{ id: string }>()
  const { t, i18n } = useTranslation()
  const { toast } = useToast()

  // Get authentication status and user role from Redux
  const isAuthenticated = useSelector(
    (state: RootState) => state.user.isAuthenticated
  )
  const userState = useSelector((state: RootState) => state.user)

  const [tutorDetails, setTutorDetails] = useState<TutorDetails | null>(null)
  const [courses, setCourses] = useState<CourseSummary[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [coursesLoading, setCoursesLoading] = useState<boolean>(true)

  const [isMessageModalOpen, setIsMessageModalOpen] = useState<boolean>(false)
  const [message, setMessage] = useState<string>('')
  const [isMessageSent, setIsMessageSent] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<string>('video')
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState<boolean>(false)
  const [showFullBio, setShowFullBio] = useState<boolean>(false)

  const isVietnamese = i18n.language === 'vi'

  const handleBooking = (): void => {
    if (!isAuthenticated) {
      toast({
        title: t('tutorDetails.toast.loginRequired'),
        description: t('tutorDetails.toast.loginToBook'),
        variant: 'destructive',
      })
      return
    }

    // Check if user is a student
    if (userState.currentUser?.roleName !== roles.STUDENT) {
      toast({
        title: t('tutorDetails.toast.studentsOnly'),
        description: t('tutorDetails.toast.studentsOnlyDescription'),
        variant: 'destructive',
      })
      return
    }

    // Log CLICK event for booking button
    if (userState.currentUser?.userId && tutorId) {
      const searchData = getSearchContextData()
      logClickEvent(tutorId, userState.currentUser.userId, searchData).catch(
        err => console.error('Error logging click event:', err)
      )
    }

    // Open booking dialog to show courses
    setIsBookingDialogOpen(true)
  }

  const handleOpenMessageDialog = (): void => {
    if (!isAuthenticated) {
      toast({
        title: t('tutorDetails.toast.loginRequired'),
        description: t('tutorDetails.toast.loginToMessage'),
        variant: 'destructive',
      })
      return
    }

    // Log CLICK event for message button
    if (userState.currentUser?.userId && tutorId) {
      const searchData = getSearchContextData()
      logClickEvent(tutorId, userState.currentUser.userId, searchData).catch(
        err => console.error('Error logging click event:', err)
      )
    }

    setIsMessageModalOpen(true)
  }

  const handleCourseClick = (courseId: number): void => {
    // Log CLICK event when navigating to course from tutor profile
    if (isAuthenticated && userState.currentUser?.userId && tutorId) {
      const searchData = getSearchContextData()
      logClickEvent(tutorId, userState.currentUser.userId, searchData).catch(
        err => console.error('Error logging click event:', err)
      )
    }

    navigate(`/course/${courseId}`)
  }

  const handleSendMessage = async (): Promise<void> => {
    if (!message.trim() || !tutorDetails || !userState.currentUser) return

    try {
      // Generate conversation ID between current user and tutor
      const conversationId = generateConversationId(
        userState.currentUser.userId,
        tutorDetails.userId
      )

      // Get or create conversation
      await chatService.getOrCreateConversation(conversationId, {
        id: conversationId,
        participant_1_id: userState.currentUser.userId,
        participant_1_name: formatUserName(userState.currentUser),
        participant_1_avatar: userState.currentUser.avatar || null,
        participant_2_id: tutorDetails.userId,
        participant_2_name: `${tutorDetails.firstName} ${tutorDetails.lastName}`,
        participant_2_avatar: tutorDetails.avatar || null,
        is_anonymous: false,
      })

      // Send the message
      await chatService.sendMessage({
        conversation_id: conversationId,
        sender_id: userState.currentUser.userId,
        sender_name: formatUserName(userState.currentUser),
        sender_avatar: userState.currentUser.avatar || null,
        content: message.trim(),
        message_type: 'text',
      })

      // Show success state
      setIsMessageSent(true)
      setMessage('')

      // Close dialog and reset after showing success
      setTimeout(() => {
        setIsMessageSent(false)
        setIsMessageModalOpen(false)

        // Show toast to guide user to chat
        toast({
          title: t('tutorDetails.dialogs.sendMessage.successTitle'),
          description: t('tutorDetails.dialogs.sendMessage.successDescription'),
        })
      }, 1500)
    } catch (error) {
      console.error('Error sending message:', error)
      toast({
        title: t('common.error'),
        description: 'Failed to send message. Please try again.',
        variant: 'destructive',
      })
    }
  }

  useEffect(() => {
    const getTutorDetails = async (): Promise<void> => {
      if (!tutorId) return

      setLoading(true)
      try {
        const data = await fetchTutorDetails(tutorId)
        if (data) {
          setTutorDetails(data)

          // Log VIEW event if user is logged in
          if (isAuthenticated && userState.currentUser?.userId) {
            const searchData = getSearchContextData()

            // Update search session
            updateSearchSession({ tutorId })

            await logViewEvent(
              tutorId,
              userState.currentUser.userId,
              searchData
            )
          }

          if (data.userId) {
            setCoursesLoading(true)
            const coursesData = await getCourseByTutorId(data.userId)
            if (coursesData) {
              setCourses(coursesData)
            }
            setCoursesLoading(false)
          }
        }
      } catch (error) {
        console.error('Error fetching tutor details:', error)
      } finally {
        setLoading(false)
      }
    }

    getTutorDetails()
  }, [tutorId, isAuthenticated, userState.currentUser?.userId])

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="container mx-auto px-4 py-6 max-w-7xl">
          <Skeleton className="h-96 w-full rounded-xl mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (!tutorDetails) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Card className="max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-10 w-10 text-gray-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {t('tutorDetails.notFound.title')}
            </h2>
            <p className="text-gray-600 mb-6">
              {t('tutorDetails.notFound.description')}
            </p>
            <Button
              onClick={() => navigate('/tutor')}
              className="bg-teal-500 hover:bg-teal-600 text-white"
            >
              {t('tutorDetails.notFound.backButton')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const bio = isVietnamese ? tutorDetails.bioVi : tutorDetails.bioEn
  const description = isVietnamese ? tutorDetails.descVi : tutorDetails.descEn

  const experienceYears = tutorDetails.experience

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Top Navigation */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/tutors')}
            className="flex items-center gap-2 text-gray-700 hover:bg-gray-100"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('tutorDetails.navigation.back')}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Section 1: Avatar */}
          <div className="space-y-6">
            <Card className="border border-gray-200 bg-[#6C5CE7] text-white overflow-hidden h-[320px]">
              <div className="relative h-full">
                <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1.5 z-10">
                  <div className="w-2 h-2 bg-white rounded-full" />
                  {t('tutorDetails.navigation.available')}
                </div>
                {tutorDetails.avatar ? (
                  <img
                    src={tutorDetails.avatar}
                    alt={`${tutorDetails.firstName} ${tutorDetails.lastName}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#2e2764] flex items-center justify-center">
                    <div className="w-40 h-40 bg-white rounded-full flex items-center justify-center">
                      <span className="text-6xl font-bold text-black">
                        {tutorDetails.firstName?.charAt(0)}{' '}
                        {tutorDetails.lastName?.charAt(0)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Section 2: Bio, Rating, Stats, Price, Buttons */}
          <div>
            <div className="flex flex-col gap-4 h-full">
              {/* Name */}
              <h1 className="text-4xl font-bold text-gray-900">
                {tutorDetails.firstName} {tutorDetails.lastName}
              </h1>

              {/* Bio with See More */}
              <div className="text-gray-700 leading-relaxed">
                <p className={showFullBio ? '' : 'line-clamp-3'}>
                  {description || bio}
                </p>
                {(description || bio) && (description || bio).length > 150 && (
                  <button
                    onClick={() => setShowFullBio(!showFullBio)}
                    className="text-[#604AD4] hover:text-[#5943E3] font-medium text-sm mt-2 inline-flex items-center"
                  >
                    {showFullBio
                      ? t('tutorDetails.buttons.seeLess')
                      : t('tutorDetails.buttons.seeMore')}
                  </button>
                )}
              </div>

              {/* Rating */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star
                      key={star}
                      className={`h-5 w-5 ${
                        star <= Math.floor(tutorDetails.rating)
                          ? 'fill-orange-400 text-orange-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-gray-600">
                  {tutorDetails.reviewCount}
                </span>
              </div>

              {/* Price */}
              <div className="text-3xl font-bold text-gray-900">
                {formatVND(tutorDetails.hourlyRate)}
                <span className="text-xl text-gray-600">
                  {t('tutorDetails.profile.perHour')}
                </span>
              </div>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="sm:w-48">
                        <Button
                          onClick={handleBooking}
                          disabled={
                            !isAuthenticated ||
                            userState.currentUser?.roleName !== roles.STUDENT
                          }
                          className="w-full bg-[#604AD4] text-white hover:text-black h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Calendar className="mr-2 h-4 w-4" />
                          {t('tutorDetails.buttons.bookTrialLesson')}
                        </Button>
                      </span>
                    </TooltipTrigger>
                    {(!isAuthenticated ||
                      userState.currentUser?.roleName !== roles.STUDENT) && (
                      <TooltipContent>
                        <p>
                          {!isAuthenticated
                            ? t('tutorDetails.tooltips.loginToBook')
                            : t('tutorDetails.tooltips.studentsOnly')}
                        </p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>

                {/* Booking Dialog */}
                <Dialog
                  open={isBookingDialogOpen}
                  onOpenChange={setIsBookingDialogOpen}
                >
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold text-gray-900">
                        {t('tutorDetails.dialogs.selectCourse.title')}
                      </DialogTitle>
                    </DialogHeader>

                    {coursesLoading ? (
                      <div className="space-y-3 py-4">
                        {[1, 2, 3].map(i => (
                          <Skeleton
                            key={i}
                            className="h-24 w-full rounded-lg"
                          />
                        ))}
                      </div>
                    ) : courses.length > 0 ? (
                      <div className="space-y-3 py-4">
                        {courses.map(course => (
                          <div
                            key={course.id}
                            onClick={() => {
                              setIsBookingDialogOpen(false)
                              handleCourseClick(course.id)
                            }}
                            className="group flex items-center gap-4 p-4 bg-gradient-to-r from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-lg border-2 border-purple-200 hover:border-[#614BD4] transition-all cursor-pointer hover:shadow-md"
                          >
                            <div className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden">
                              {course.pictureUrl ? (
                                <img
                                  src={course.pictureUrl}
                                  alt={course.name}
                                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                />
                              ) : (
                                <div className="w-full h-full bg-[#614BD4] flex items-center justify-center">
                                  <GraduationCap className="w-12 h-12 text-white" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-lg text-gray-900 group-hover:text-[#614BD4] transition-colors mb-1">
                                {course.name}
                              </h4>
                              <p className="text-sm text-gray-600">
                                {t(
                                  'tutorDetails.dialogs.selectCourse.clickToView'
                                )}
                              </p>
                            </div>
                            <div className="flex-shrink-0">
                              <ArrowLeft className="w-5 h-5 text-[#614BD4] rotate-180 group-hover:translate-x-1 transition-transform" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 text-center">
                        <div className="rounded-full bg-gray-100 p-6 w-fit mx-auto mb-4">
                          <BookOpen className="w-12 h-12 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {t('tutorDetails.dialogs.selectCourse.noCourses')}
                        </h3>
                        <p className="text-gray-500">
                          {t(
                            'tutorDetails.dialogs.selectCourse.noCoursesDescription'
                          )}
                        </p>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>

                <Dialog
                  open={isMessageModalOpen}
                  onOpenChange={setIsMessageModalOpen}
                >
                  <DialogTrigger asChild>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="sm:w-48">
                            <Button
                              onClick={handleOpenMessageDialog}
                              disabled={!isAuthenticated}
                              variant="outline"
                              className="w-full bg-[#EE7D21] text-white hover:text-black h-11 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <MessageSquare className="mr-2 h-4 w-4" />
                              {t('tutorDetails.buttons.sendMessage')}
                            </Button>
                          </span>
                        </TooltipTrigger>
                        {!isAuthenticated && (
                          <TooltipContent>
                            <p>{t('tutorDetails.tooltips.loginToMessage')}</p>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    </TooltipProvider>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold text-gray-900">
                        {t('tutorDetails.dialogs.sendMessage.title')}
                      </DialogTitle>
                    </DialogHeader>
                    {!isMessageSent ? (
                      <div className="space-y-4">
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="text-sm text-gray-700 font-medium">
                            {t('tutorDetails.dialogs.sendMessage.infoTitle')}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {t(
                              'tutorDetails.dialogs.sendMessage.infoDescription'
                            )}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="message"
                            className="text-sm font-semibold"
                          >
                            {t('tutorDetails.dialogs.sendMessage.label')}
                          </Label>
                          <Textarea
                            id="message"
                            placeholder={t(
                              'tutorDetails.dialogs.sendMessage.placeholder'
                            )}
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            className="min-h-[120px] resize-none border border-gray-300"
                          />
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={handleSendMessage}
                            className="flex-1 bg-teal-500 hover:bg-teal-600 text-white"
                            disabled={!message.trim()}
                          >
                            <Send className="mr-2 h-4 w-4" />
                            {t('tutorDetails.buttons.send')}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setIsMessageModalOpen(false)}
                            className="border border-gray-300"
                          >
                            {t('tutorDetails.buttons.cancel')}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                          <CheckCircle className="h-10 w-10 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                          {t('tutorDetails.dialogs.sendMessage.successTitle')}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {t(
                            'tutorDetails.dialogs.sendMessage.successDescription'
                          )}
                        </p>
                      </div>
                    )}
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>

          {/* Section 3: Experience, Students, Tag and Subject */}
          <div className="space-y-3 border-l border-gray-200">
            {/* Experience and Students - Side by Side */}
            <div className="grid grid-cols-1 gap-3">
              <div className="flex gap-3 p-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Briefcase className="h-5 w-5 text-orange-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold  text-[#6C5CE7]">
                    {t('tutorDetails.sections.about.experience')}
                  </h3>
                  <p className="text-sm text-gray-600 mt-0.5 break-words">
                    {experienceYears
                      ? experienceYears
                      : t('tutorDetails.common.notAvailable')}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 p-3">
                <div className="w-10 h-10  rounded-lg flex items-center justify-center flex-shrink-0">
                  <User className="h-5 w-5 text-orange-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[#6C5CE7]">
                    {t('tutorDetails.sections.about.students')}
                  </h3>
                  <p className="text-sm text-gray-600 mt-0.5 break-words">
                    {tutorDetails.studentCount
                      ? tutorDetails.studentCount
                      : t('tutorDetails.common.notAvailable')}
                  </p>
                </div>
              </div>
            </div>

            {/* Tag Section */}
            <div className="flex gap-3 p-3 ">
              <div className="w-10 h-10  rounded-lg flex items-center justify-center flex-shrink-0">
                <Tag className="h-5 w-5 text-orange-500" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold  text-sm mb-1 text-[#6C5CE7]">
                  {t('tutorDetails.sections.about.tag')}
                </h3>
                <p className="text-xs text-gray-600 break-words line-clamp-3">
                  {tutorDetails.tags && tutorDetails.tags.length > 0
                    ? tutorDetails.tags
                        .map(tag => (isVietnamese ? tag.nameVi : tag.nameEn))
                        .join(', ')
                    : t('tutorDetails.common.notAvailable')}
                </p>
              </div>
            </div>

            {/* Subject Section */}
            <div className="flex gap-3 p-3 ">
              <div className="w-10 h-10  rounded-lg flex items-center justify-center flex-shrink-0">
                <Book className="h-5 w-5 text-orange-500" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold  text-sm mb-1 text-[#6C5CE7]">
                  {t('tutorDetails.sections.about.subject')}
                </h3>
                <p className="text-xs text-gray-600 break-words line-clamp-3">
                  {tutorDetails.subjects && tutorDetails.subjects.length > 0
                    ? tutorDetails.subjects
                        .map(subject =>
                          isVietnamese ? subject.nameVi : subject.nameEn
                        )
                        .join(', ')
                    : t('tutorDetails.common.notAvailable')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* About Section - Full Width Below */}
        <div className="mt-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {t('tutorDetails.sections.about.title')}
          </h2>
          {description && (
            <p className="text-gray-700 leading-relaxed mb-6">{description}</p>
          )}
        </div>

        {/* Tabs and Content - Full Width */}
        <div className="mt-6">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex gap-8">
              {['video', 'reviews', 'course', 'schedule'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-base font-medium capitalize transition-colors relative ${
                    activeTab === tab
                      ? 'text-teal-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {t(`tutorDetails.tabs.${tab}`)}
                  {activeTab === tab && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-teal-600" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="mt-6 space-y-6">
            {activeTab === 'video' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  {t('tutorDetails.sections.video.title')}
                </h2>
                {tutorDetails.videoLink ? (
                  <div className="aspect-video w-full bg-black rounded-lg overflow-hidden">
                    <iframe
                      src={tutorDetails.videoLink}
                      className="w-full h-full"
                      allow="accelerometer; default; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="aspect-video w-full bg-gray-100 rounded-lg flex flex-col items-center justify-center text-gray-500">
                    <Video className="h-16 w-16 mb-4" />
                    <p className="text-lg font-medium">
                      {t('tutorDetails.sections.video.noVideo')}
                    </p>
                    <p className="text-sm mt-2">
                      {t('tutorDetails.sections.video.noVideoDescription')}
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  {t('tutorDetails.sections.reviews.title')}
                </h2>
                <TutorReviews tutorId={tutorDetails.userId} />
              </div>
            )}

            {activeTab === 'course' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {t('tutorDetails.sections.course.title')}
                  </h2>
                  {!coursesLoading && courses.length > 0 && (
                    <Badge variant="secondary" className="text-sm px-3 py-1">
                      {courses.length}{' '}
                      {courses.length === 1
                        ? t('tutorDetails.sections.course.courseLabel')
                        : t('tutorDetails.sections.course.coursesLabel')}
                    </Badge>
                  )}
                </div>
                {coursesLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => (
                      <Skeleton key={i} className="h-64 w-full rounded-lg" />
                    ))}
                  </div>
                ) : courses.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {courses.map(course => (
                      <Card
                        key={course.id}
                        className="group overflow-hidden hover:shadow-lg transition-shadow cursor-pointer flex flex-col"
                        onClick={() => handleCourseClick(course.id)}
                      >
                        <div
                          className={`relative h-48 ${course.pictureUrl ? 'bg-gradient-to-br from-gray-200 to-gray-400' : 'bg-[#614BD4] text-white'} flex items-center justify-center border-b border-gray-200`}
                        >
                          {course.pictureUrl ? (
                            <img
                              src={course.pictureUrl}
                              alt={course.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <BookOpen className="h-16 w-16" />
                          )}
                        </div>

                        <CardContent className="p-4 flex flex-col flex-1">
                          <h3 className="font-bold text-lg line-clamp-2 min-h-[2.5rem] group-hover:text-[--primary] transition-colors">
                            {course.name}
                          </h3>

                          <div className="flex-1" />

                          <Button className="w-full bg-[#614BD4] hover:bg-[#6750db] text-white mt-4">
                            {t('tutorDetails.buttons.viewDetails')}
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="border-2 border-dashed border-gray-300">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                      <div className="rounded-full bg-gray-100 p-6 mb-4">
                        <BookOpen className="w-12 h-12 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {t('tutorDetails.sections.course.noCourses')}
                      </h3>
                      <p className="text-gray-500 max-w-sm">
                        {t('tutorDetails.sections.course.noCoursesDescription')}
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {activeTab === 'schedule' && (
              <div>
                <TutorScheduleComponent tutorId={tutorDetails.userId} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function TutorDetails(): React.ReactElement {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center">
          <Skeleton className="h-[600px] w-full max-w-6xl rounded-lg" />
        </div>
      }
    >
      <TutorComponent />
    </Suspense>
  )
}
