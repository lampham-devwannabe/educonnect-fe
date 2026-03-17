import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Home,
  Users,
  ChevronDown,
  MonitorPlay,
  BookOpen,
  BadgeCheck,
  ChevronsUpDown,
  LogOut,
  CalendarCheck,
  ClipboardList,
  UserPen,
  ShieldCheck,
  CalendarClock,
  Calendar1Icon,
  Landmark, // ADD this icon for schedule changes
  Activity,
} from 'lucide-react'

import { Button } from './ui/button'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import type { User } from '@/models/user'
import { logout } from '@/services/auth'
import { roles } from '@/constants/const'
import { useTranslation } from 'react-i18next'

interface SidebarProps {
  user: User | null
}

const Sidebar: React.FC<SidebarProps> = ({ user }) => {
  const location = useLocation()
  const { t } = useTranslation()
  const [activeLink, setActiveLink] = useState<string>('/dashboard')

  const [syllabusSubmenuOpen, setSyllabusSubmenuOpen] = useState<boolean>(false)
  const [scheduleSubmenuOpen, setScheduleSubmenuOpen] = useState<boolean>(false)

  // Update active link and submenu states based on current route
  useEffect(() => {
    const path = location.pathname
    setActiveLink(path)

    // Close all submenus first
    setSyllabusSubmenuOpen(false)
    setScheduleSubmenuOpen(false)

    // Auto-open Material submenu if on syllabus, subjects, tags, or videos pages
    if (
      path.startsWith('/dashboard/syllabus') ||
      path === '/dashboard/subjects' ||
      path === '/dashboard/tags' ||
      (path === '/dashboard/videos' &&
        (user?.roleName === roles.ADMIN || user?.roleName === roles.STAFF))
    ) {
      setSyllabusSubmenuOpen(true)
    } else if (
      path === '/dashboard/myschedule' ||
      path === '/dashboard/available' ||
      path === '/dashboard/class-register' ||
      path === '/dashboard/tutor-exceptions'
    ) {
      setScheduleSubmenuOpen(true)
    }
  }, [location.pathname, user?.roleName])

  const toggleScheduleSubmenu = () => {
    setScheduleSubmenuOpen(!scheduleSubmenuOpen)
  }

  const getRoleLabel = (roleName: string | undefined): string => {
    if (!roleName) return ''
    const roleKey = roleName.toLowerCase()
    return t(`roles.${roleKey}`, roleName) // fallback to original if translation not found
  }

  const handleLogout = async () => {
    await logout()
  }
  return (
    <div className="hidden mb-5 border-r bg-background md:block">
      <div className="flex flex-col h-full fixed md:w-[200px] lg:w-[280px] justify-between">
        <div className="flex h-14 py-3 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link
            to="/"
            className="flex items-center mt-2 mb-2 gap-2 font-semibold"
          >
            <img
              src="/assets/icon/logo.png"
              alt="smart academy"
              width={80}
              height={80}
            />
          </Link>
        </div>

        <div
          className="flex h-fit max-h-screen overflow-y-scroll flex-col gap-2 mt-3 mx-1"
          style={{ scrollbarWidth: 'none' }}
        >
          <div className="flex-1">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              {/* Dashboard link */}
              <Link
                to="/dashboard"
                onClick={() => {
                  setActiveLink('/dashboard')
                  setSyllabusSubmenuOpen(false)

                  setScheduleSubmenuOpen(false)
                }}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                  activeLink === '/dashboard'
                    ? 'bg-muted text-primary'
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                <Home className="h-4 w-4" />
                {t('sidebar.dashboard')}
              </Link>

              {/* Tutor Monthly Stats - Admin/Staff only */}
              {(user?.roleName === roles.ADMIN ||
                user?.roleName === roles.STAFF) && (
                <Link
                  to="/dashboard/tutor-monthly-stats"
                  onClick={() => {
                    setActiveLink('/dashboard/tutor-monthly-stats')
                    setSyllabusSubmenuOpen(false)
                    setScheduleSubmenuOpen(false)
                  }}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                    activeLink === '/dashboard/tutor-monthly-stats'
                      ? 'bg-muted text-primary'
                      : 'text-muted-foreground hover:text-primary'
                  }`}
                >
                  <Activity className="h-4 w-4" />
                  {t('sidebar.tutorMonthlyStats')}
                </Link>
              )}

              {/* Course management */}
              {(user?.roleName === roles.ADMIN ||
                user?.roleName === roles.STAFF) && (
                <Link
                  to="/dashboard/courses"
                  onClick={() => {
                    setActiveLink('/dashboard/courses')
                    setSyllabusSubmenuOpen(false)
                  }}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                    activeLink === '/dashboard/courses'
                      ? 'bg-muted text-primary'
                      : 'text-muted-foreground hover:text-primary'
                  }`}
                >
                  <MonitorPlay className="h-4 w-4" />
                  {t('sidebar.course')}
                </Link>
              )}
              {user?.roleName === roles.TUTOR && (
                <>
                  <Link
                    to="/dashboard/courses/tutor"
                    onClick={() => {
                      setActiveLink('/dashboard/courses/tutor')
                      setSyllabusSubmenuOpen(false)
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                      activeLink === '/dashboard/courses/tutor'
                        ? 'bg-muted text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    <MonitorPlay className="h-4 w-4" />
                    {t('sidebar.course')}
                  </Link>
                  <Link
                    to="/dashboard/tutor/class/list"
                    onClick={() => {
                      setActiveLink('/dashboard/tutor/class/list')
                      setScheduleSubmenuOpen(false)
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                      activeLink === '/dashboard/tutor/class/list'
                        ? 'bg-muted text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    <Landmark className="h-4 w-4" />
                    {t('sidebar.classes')}
                  </Link>

                  <Link
                    to="/dashboard/tutor/booking-requests"
                    onClick={() => {
                      setActiveLink('/dashboard/tutor/booking-requests')
                      setScheduleSubmenuOpen(false)
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                      activeLink === '/dashboard/tutor/booking-requests'
                        ? 'bg-muted text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    <Calendar1Icon className="h-4 w-4" />
                    {t('sidebar.bookings')}
                  </Link>

                  <div>
                    <button
                      onClick={toggleScheduleSubmenu}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                        activeLink === '/dashboard/category'
                          ? 'bg-muted text-primary'
                          : 'text-muted-foreground hover:text-primary'
                      }`}
                    >
                      <CalendarCheck className="h-4 w-4" />
                      {t('sidebar.schedule')}
                      <ChevronDown
                        className={`h-4 w-4 ml-auto transition-transform ${
                          scheduleSubmenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {scheduleSubmenuOpen && (
                      <div className="ml-8 flex flex-col gap-1">
                        <Link
                          to="/dashboard/available"
                          onClick={() => setActiveLink('/dashboard/available')}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                            activeLink === '/dashboard/available'
                              ? 'bg-muted text-primary'
                              : 'text-muted-foreground hover:text-primary'
                          }`}
                        >
                          {t('sidebar.manageSchedule')}
                        </Link>
                        <Link
                          to="/dashboard/tutor-exceptions"
                          onClick={() => {
                            setActiveLink('/dashboard/tutor-exceptions')
                          }}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                            activeLink === '/dashboard/tutor-exceptions'
                              ? 'bg-muted text-primary'
                              : 'text-muted-foreground hover:text-primary'
                          }`}
                        >
                          {t('sidebar.leaveRequests')}
                        </Link>
                      </div>
                    )}
                  </div>

                  <Link
                    to="/dashboard/tutor-profile"
                    onClick={() => {
                      setActiveLink('/dashboard/tutor-profile')
                      setScheduleSubmenuOpen(false)
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                      activeLink === '/dashboard/tutor-profile'
                        ? 'bg-muted text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    <UserPen className="h-4 w-4" />
                    {t('sidebar.profile')}
                  </Link>
                </>
              )}

              {/* ADMIN-only menus */}
              {(user?.roleName === roles.ADMIN ||
                user?.roleName === roles.STAFF) && (
                <>
                  {user?.roleName !== roles.STAFF && (
                    <Link
                      to="/dashboard/user"
                      onClick={() => {
                        setActiveLink('/dashboard/user')
                        setSyllabusSubmenuOpen(false)
                      }}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                        activeLink === '/dashboard/user'
                          ? 'bg-muted text-primary'
                          : 'text-muted-foreground hover:text-primary'
                      }`}
                    >
                      <Users className="h-4 w-4" />
                      {t('sidebar.user')}
                    </Link>
                  )}

                  {/* Tutor Verification */}
                  <Link
                    to="/dashboard/verification"
                    onClick={() => {
                      setActiveLink('/dashboard/verification')
                      setSyllabusSubmenuOpen(false)
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                      activeLink === '/dashboard/verification' ||
                      activeLink.startsWith('/dashboard/verification/')
                        ? 'bg-muted text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {t('sidebar.tutorVerification')}
                  </Link>

                  <Link
                    to="/dashboard/admin/bookings"
                    aria-label="Quản lý đặt lịch và booking"
                    onClick={() => {
                      setActiveLink('/dashboard/admin/bookings')
                      setSyllabusSubmenuOpen(false)
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                      activeLink === '/dashboard/admin/bookings' ||
                      activeLink.startsWith('/dashboard/admin/bookings/')
                        ? 'bg-muted text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    <Calendar1Icon className="h-4 w-4" />
                    {t('sidebar.bookings')}
                  </Link>

                  {/* Syllabus */}
                  <div>
                    <button
                      onClick={() =>
                        setSyllabusSubmenuOpen(!syllabusSubmenuOpen)
                      }
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                        syllabusSubmenuOpen
                          ? 'bg-muted text-primary'
                          : 'text-muted-foreground hover:text-primary'
                      }`}
                    >
                      <BookOpen className="h-4 w-4" />
                      {t('sidebar.material')}
                      <ChevronDown
                        className={`h-4 w-4 ml-auto transition-transform ${
                          syllabusSubmenuOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {syllabusSubmenuOpen && (
                      <div className="ml-8 flex flex-col gap-1">
                        <Link
                          to="/dashboard/syllabus"
                          onClick={() => setActiveLink('/dashboard/syllabus')}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                            activeLink === '/dashboard/syllabus'
                              ? 'bg-muted text-primary'
                              : 'text-muted-foreground hover:text-primary'
                          }`}
                        >
                          {t('sidebar.manageSyllabuses')}
                        </Link>
                        <Link
                          to="/dashboard/subjects"
                          onClick={() => setActiveLink('/dashboard/subjects')}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                            activeLink === '/dashboard/subjects'
                              ? 'bg-muted text-primary'
                              : 'text-muted-foreground hover:text-primary'
                          }`}
                        >
                          {t('sidebar.manageSubjects')}
                        </Link>
                        <Link
                          to="/dashboard/tags"
                          onClick={() => setActiveLink('/dashboard/tags')}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                            activeLink === '/dashboard/tags'
                              ? 'bg-muted text-primary'
                              : 'text-muted-foreground hover:text-primary'
                          }`}
                        >
                          {t('sidebar.manageTags')}
                        </Link>
                        <Link
                          to="/dashboard/videos"
                          onClick={() => setActiveLink('/dashboard/videos')}
                          className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                            activeLink === '/dashboard/videos'
                              ? 'bg-muted text-primary'
                              : 'text-muted-foreground hover:text-primary'
                          }`}
                        >
                          {t('sidebar.manageVideos')}
                        </Link>
                      </div>
                    )}
                  </div>

                  <Link
                    to="/dashboard/admin-exceptions"
                    aria-label="Quản lý đặt lịch và booking"
                    onClick={() => {
                      setActiveLink('/dashboard/admin-exceptions')
                      setSyllabusSubmenuOpen(false)
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                      activeLink === '/dashboard/admin-exceptions' ||
                      activeLink.startsWith('/dashboard/admin-exceptions/')
                        ? 'bg-muted text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    <ClipboardList className="h-4 w-4" />
                    {t('sidebar.leaveRequests')}
                  </Link>

                  {/* Leave Requests */}
                  <Link
                    to="/dashboard/schedule-changes"
                    onClick={() => {
                      setActiveLink('/dashboard/schedule-changes')
                      setSyllabusSubmenuOpen(false)
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                      activeLink === '/dashboard/schedule-changes'
                        ? 'bg-muted text-primary'
                        : 'text-muted-foreground hover:text-primary'
                    }`}
                  >
                    <CalendarClock className="h-4 w-4" />
                    {t('sidebar.scheduleChanges')}
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>

        {/* User Profile Footer */}
        <div className="mt-auto p-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start">
                <Avatar className="mr-2 h-8 w-8">
                  <AvatarImage src={user?.avatar} alt={user?.firstName} />
                  <AvatarFallback>{user?.firstName || 'UN'}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col items-start">
                  <span className="text-sm font-medium">
                    {user?.firstName + ' ' + user?.lastName || 'User'}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {getRoleLabel(user?.roleName)}
                  </span>
                </div>
                <ChevronsUpDown className="ml-auto h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {user?.firstName + ' ' + user?.lastName || 'User'}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {getRoleLabel(user?.roleName)}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <Link to="/profile">
                  <DropdownMenuItem>
                    <BadgeCheck className="mr-2 h-4 w-4" />
                    <span>{t('sidebar.account')}</span>
                  </DropdownMenuItem>
                </Link>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>{t('sidebar.logOut')}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}

export default Sidebar
