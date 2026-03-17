import React, { useEffect, useState } from 'react'
import { Button } from '../../components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '../../components/ui/card'
import { ScrollArea } from '../../components/ui/scroll-area'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../../components/ui/tabs'
import { Calendar, Edit, Mail, Phone, MapPin, Lock, Settings } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar } from '../../components/ui/avatar'
import { formatDistanceToNow } from 'date-fns'
import { Badge } from '../../components/ui/badge'
import { UpdateProfileModal } from '@/components/updateProfileModal.tsx'
import { ChangePasswordModal } from '@/components/changePasswordModal'
import type { User } from '@/models/user'
import axios from '@/services/axios'
import { toast } from '@/hooks/useToast'
import { useDispatch, useSelector } from 'react-redux'
import type { RootState } from '@/redux/store'
import { setUser } from '@/redux/userSlice'
import { useTranslation } from 'react-i18next'
import { BookedCourses } from './booking/bookedCourses'
import { roles } from '@/constants/const'
import PaymentListPage from './payment/paymentList'
import type { Tag } from '@/models/tag'

const UserProfile: React.FC = () => {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] =
    useState<boolean>(false)
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState<boolean>(false)
  const dispatch = useDispatch()
  const userState = useSelector((state: RootState) => state.user)
  const [tutorCourses, setTutorCourses] = useState<any[]>([])
  const [preferredTags, setPreferredTags] = useState<Tag[]>([])

  const handleProfileUpdate = (updatedUser: User) => {
    dispatch(setUser(updatedUser))
    toast({
      title: 'Success',
      description: 'Profile updated successfully',
    })
  }

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await axios.get('/users/my-info')
        const data = res.data
        if (data.code === 1000) {
          const userData = {
            userId: data.result.userId,
            lastName: data.result.lastName,
            firstName: data.result.firstName,
            email: data.result.email,
            avatar: data.result.avatar,
            roleName: data.result.roleName,
            phoneNumber: data.result.phoneNumber,
            username: data.result.username,
            address: data.result.address,
            dob: data.result.dob,
          }
          dispatch(setUser(userData))
        }
      } catch (error) {
        console.error('Something went wrong...')
      }
    }
    fetchUserData()
  }, [dispatch])

  useEffect(() => {
    const fetchTutorCourses = async () => {
      if (
        userState?.currentUser?.roleName?.toLowerCase() ===
        roles.TUTOR.toLowerCase()
      ) {
        try {
          const res = await axios.get('/courses/instructor')
          if (res.data.code === 1000) {
            setTutorCourses(res.data.result)
          }
        } catch (error) {
          console.error('Failed to fetch tutor courses:', error)
        }
      }
    }
    fetchTutorCourses()
  }, [userState?.currentUser?.roleName])

  useEffect(() => {
    const fetchPreferredTags = async () => {
      if (
        userState?.currentUser?.roleName?.toLowerCase() ===
        roles.STUDENT.toLowerCase()
      ) {
        try {
          const res = await axios.get('/students/preferred-tags')
          if (res.data.code === 1000 && res.data.result) {
            setPreferredTags(res.data.result)
          }
        } catch (error) {
          console.error('Failed to fetch preferred tags:', error)
        }
      }
    }
    fetchPreferredTags()
  }, [userState?.currentUser?.roleName])

  const userRole = userState?.currentUser?.roleName?.toLowerCase()

  return (
    <div className="container mx-auto p-4">
      <div>
        <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-white to-gray-50/50">
          <CardHeader className="hero-img-bg bg-purple-50 pb-8 relative">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-xl font-semibold flex items-center gap-2 text-gray-900">
                  <div className="w-2 h-2 bg-[--primary] rounded-full"></div>
                  {i18n.language === 'vi'
                    ? `${t('profilePage.profile')} ${t(`roles.${userState?.currentUser?.roleName?.toLowerCase()}`)}`
                    : `${t(`roles.${userState?.currentUser?.roleName?.toLowerCase()}`)} ${t('profilePage.profile')}`}
                </CardTitle>
                <p className="text-gray-600 text-sm mt-1">
                  {t('profilePage.manageAccount')}
                </p>
              </div>
              {userState?.currentUser?.userId && (
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="bg-purple-500 hover:bg-purple-600 text-white border-purple-600"
                    onClick={() => setIsUpdateModalOpen(true)}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    {t('profilePage.updateProfile')}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="bg-purple-500 hover:bg-purple-600 text-white border-purple-600"
                    onClick={() => setIsChangePasswordModalOpen(true)}
                  >
                    <Lock className="mr-2 h-4 w-4" />
                    {t('changePassword.changePasswordButton')}
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="p-8">
            <div className="flex flex-col lg:flex-row gap-8">
              <div className="flex flex-col items-center lg:items-start">
                <div className="relative">
                  {userState?.currentUser?.avatar ? (
                    <img
                      src={userState.currentUser.avatar}
                      alt={
                        `${userState?.currentUser?.firstName || ''} ${userState?.currentUser?.lastName || ''}`.trim() ||
                        'User Image'
                      }
                      className="rounded-2xl w-40 h-40 object-cover shadow-lg border-4 border-white"
                    />
                  ) : (
                    <div className="rounded-2xl w-40 h-40 flex items-center justify-center shadow-lg border-4 border-white bg-purple-500">
                      <span className="text-white text-6xl font-bold">
                        {(
                          userState?.currentUser?.firstName?.[0] ||
                          userState?.currentUser?.lastName?.[0] ||
                          'U'
                        ).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                </div>

                <Badge
                  variant="secondary"
                  className="mt-4 px-3 py-1 bg-blue-100 text-blue-700 capitalize"
                >
                  {userState?.currentUser?.roleName}
                </Badge>
              </div>

              {/* User Information Section */}
              <div className="flex-1 space-y-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">
                    {`${userState?.currentUser?.firstName || ''} ${userState?.currentUser?.lastName || ''}`.trim() ||
                      'User Name'}
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Contact Information */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                      {t('profilePage.contact')}
                    </h3>

                    <div className="flex items-center gap-3 text-gray-700">
                      <Mail className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">
                        {userState?.currentUser?.email || ''}
                      </span>
                    </div>

                    {userState?.currentUser?.phoneNumber && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Phone className="h-4 w-4 text-green-500" />
                        <span className="text-sm">
                          {userState.currentUser?.phoneNumber}
                        </span>
                      </div>
                    )}

                    {userState?.currentUser?.address && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <MapPin className="h-4 w-4 text-red-500" />
                        <span className="text-sm">
                          {userState.currentUser?.address}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Personal Information */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                      {t('profilePage.personal')}
                    </h3>

                    {userState?.currentUser?.dob && (
                      <div className="flex items-center gap-3 text-gray-700">
                        <Calendar className="h-4 w-4 text-purple-500" />
                        <span className="text-sm">
                          {new Date(
                            userState.currentUser.dob
                          ).toLocaleDateString(
                            i18n.language === 'vi' ? 'vi-VN' : 'en-US',
                            {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            }
                          )}
                        </span>
                      </div>
                    )}

                    {/* Preferred Tags Section - Only for Students */}
                    {userRole === roles.STUDENT.toLowerCase() && (
                      <div className="space-y-3 pt-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                            {t('profilePage.preferredTags')}
                          </h3>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate('/preferences')}
                            className="text-purple-600 hover:text-purple-700 hover:bg-purple-50 h-7 px-2"
                          >
                            <Settings className="h-3 w-3 mr-1" />
                            {t('profilePage.editPreferences') || 'Edit'}
                          </Button>
                        </div>
                        {preferredTags.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {preferredTags.map((tag) => (
                              <Badge
                                key={tag.id}
                                variant="secondary"
                                className="px-3 py-1 bg-purple-100 text-purple-700 hover:bg-purple-200"
                              >
                                {i18n.language === 'vi' ? tag.nameVi : tag.nameEn}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500">
                            {t('profilePage.noPreferredTags') ||
                              'No preferred tags selected. Click Edit to choose your preferences.'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Update Profile Modal */}
        {userState?.currentUser?.userId && (
          <UpdateProfileModal
            isOpen={isUpdateModalOpen}
            onClose={() => setIsUpdateModalOpen(false)}
            userData={userState.currentUser}
            onProfileUpdate={handleProfileUpdate}
          />
        )}

        {/* Change Password Modal */}
        <ChangePasswordModal
          isOpen={isChangePasswordModalOpen}
          onClose={() => setIsChangePasswordModalOpen(false)}
        />

        <div>
          {userRole !== roles.ADMIN.toLowerCase() && (
            <div>
              <Tabs
                defaultValue={
                  userRole === roles.TUTOR.toLowerCase()
                    ? 'my-courses'
                    : 'booked-courses'
                }
                className="w-full"
              >
                {userRole === roles.STUDENT.toLowerCase() && (
                  <TabsList className="flex overflow-x-scroll lg:w-fit lg:overflow-hidden lg:justify-start mt-6">
                    <TabsTrigger
                      className="ml-24 lg:ml-0"
                      value="booked-courses"
                    >
                      {t('profilePage.bookedCourses')}
                    </TabsTrigger>
                    <TabsTrigger value="payment-history">
                      {t('profilePage.paymentHistory')}
                    </TabsTrigger>
                  </TabsList>
                )}

                {userRole === roles.STUDENT.toLowerCase() && (
                  <>
                    <TabsContent value="booked-courses">
                      <div className="container mx-auto py-6">
                        <BookedCourses />
                      </div>
                    </TabsContent>
                    <TabsContent value="payment-history">
                      <div className="py-6">
                        <PaymentListPage />
                      </div>
                    </TabsContent>
                  </>
                )}

                {userRole === roles.TUTOR.toLowerCase() && (
                  <>
                    <TabsContent value="my-courses">
                      <div className="mx-auto py-4">
                        <h2 className="text-2xl font-bold mb-6">
                          {t('profilePage.myCreatedCourses')}
                        </h2>
                        <ScrollArea className="h-[800px] rounded-lg border bg-card p-1">
                          <div className="grid gap-4 p-4">
                            {tutorCourses.length === 0 ? (
                              <div className="text-center text-muted-foreground">
                                <p className="text-lg">
                                  {t('profilePage.noCoursesCreated')}
                                </p>
                              </div>
                            ) : (
                              tutorCourses?.map((course, index: number) => (
                                <Card
                                  key={index}
                                  className="overflow-hidden transition-all duration-300 hover:shadow-lg"
                                >
                                  <div className="flex flex-col md:flex-row">
                                    <div className="relative w-full md:w-1/3 h-48 md:h-auto">
                                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                                      <img
                                        src={
                                          course.thumbnail || '/placeholder.svg'
                                        }
                                        alt={course.title}
                                        className="object-cover w-full h-full"
                                      />
                                      <Badge className="absolute top-3 right-3 z-20 bg-blue-500 hover:bg-blue-600">
                                        {course.status || 'Active'}
                                      </Badge>
                                    </div>

                                    <div className="flex-1 p-6">
                                      <CardHeader className="p-0 pb-4">
                                        <h3 className="text-xl font-bold">
                                          {course.title}
                                        </h3>
                                        <p className="text-muted-foreground text-sm mt-2">
                                          {course.description}
                                        </p>
                                      </CardHeader>

                                      <CardContent className="p-0 py-4">
                                        <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                                          <div className="flex items-center">
                                            <Avatar className="h-4 w-4 mr-2" />
                                            <span>
                                              {course.enrollments || 0}{' '}
                                              {t('profilePage.students')}
                                            </span>
                                          </div>
                                          <div className="flex items-center">
                                            <Calendar className="h-4 w-4 mr-2" />
                                            <span>
                                              {t('profilePage.created')}{' '}
                                              {formatDistanceToNow(
                                                new Date(
                                                  course.createdAt || new Date()
                                                ),
                                                { addSuffix: true }
                                              )}
                                            </span>
                                          </div>
                                        </div>
                                      </CardContent>

                                      <CardFooter className="p-0 pt-4 flex justify-between items-center">
                                        <Link
                                          to={`/instructor/course/${course._id}`}
                                        >
                                          <Button
                                            variant="outline"
                                            className="gap-2"
                                          >
                                            <Edit className="h-4 w-4" />
                                            {t('profilePage.manageCourse')}
                                          </Button>
                                        </Link>
                                      </CardFooter>
                                    </div>
                                  </div>
                                </Card>
                              ))
                            )}
                          </div>
                        </ScrollArea>
                      </div>
                    </TabsContent>
                  </>
                )}
              </Tabs>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default UserProfile
