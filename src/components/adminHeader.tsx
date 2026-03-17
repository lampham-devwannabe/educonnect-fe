import React, { useState, useMemo } from 'react'
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet'
import { Button } from './ui/button'
import {
  Search,
  Menu,
  CircleUser,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'
import { Input } from './ui/input'
import { ScrollArea } from './ui/scroll-area'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'

import { useNavigate, Link } from 'react-router-dom'
import type { User } from '@/models/user'
import { cn } from '@/lib/utils'
import LanguageSwitcher from './languageSwitcher.tsx'
import { logout } from '@/services/auth'
import { useTranslation } from 'react-i18next'
import { useNotifications } from '@/hooks/useNotifications'
import { Notifications } from './notifications'
import type { Notification } from '@/models/notification'
import { Bell } from 'lucide-react'

// Define role types
type UserRole = 'ADMIN' | 'TUTOR' | 'STAFF'

interface DashboardOption {
  labelKey: string
  path?: string
  roles: UserRole[]
  children?: DashboardOption[]
}

interface HeaderProps {
  user: User | null
}

const Header: React.FC<HeaderProps> = ({ user }) => {
  const { t } = useTranslation()
  const userRole = user?.roleName

  const allDashboardOptions: DashboardOption[] = [
    {
      labelKey: 'adminHeader.dashboard',
      path: '/dashboard',
      roles: ['ADMIN', 'TUTOR', 'STAFF'],
    },

    {
      labelKey: 'adminHeader.courseManagement',
      path: '/dashboard/courses',
      roles: ['ADMIN', 'STAFF'],
    },
    {
      labelKey: 'adminHeader.myCourses',
      path: '/dashboard/courses/tutor',
      roles: ['TUTOR'],
    },

    {
      labelKey: 'adminHeader.classes',
      path: '/dashboard/tutor/class/list',
      roles: ['TUTOR'],
    },
    {
      labelKey: 'adminHeader.schedule',
      roles: ['TUTOR'],
      children: [
        {
          labelKey: 'adminHeader.manageSchedule',
          path: '/dashboard/available',
          roles: ['TUTOR'],
        },
        {
          labelKey: 'adminHeader.leaveRequests',
          path: '/dashboard/tutor-exceptions',
          roles: ['TUTOR'],
        },
      ],
    },
    {
      labelKey: 'adminHeader.profile',
      path: '/dashboard/tutor-profile',
      roles: ['TUTOR'],
    },
    {
      labelKey: 'adminHeader.users',
      path: '/dashboard/user',
      roles: ['ADMIN', 'STAFF'],
    },
    {
      labelKey: 'adminHeader.tutorVerification',
      path: '/dashboard/verification',
      roles: ['ADMIN', 'STAFF'],
    },
    {
      labelKey: 'adminHeader.bookings',
      path: '/dashboard/admin/bookings',
      roles: ['ADMIN', 'STAFF'],
    },
    {
      labelKey: 'adminHeader.material',
      roles: ['ADMIN', 'STAFF'],
      children: [
        {
          labelKey: 'adminHeader.manageSyllabuses',
          path: '/dashboard/syllabus',
          roles: ['ADMIN', 'STAFF'],
        },
        {
          labelKey: 'adminHeader.manageSubjects',
          path: '/dashboard/subjects',
          roles: ['ADMIN', 'STAFF'],
        },
        {
          labelKey: 'adminHeader.manageTags',
          path: '/dashboard/tags',
          roles: ['ADMIN', 'STAFF'],
        },
        {
          labelKey: 'adminHeader.manageVideos',
          path: '/dashboard/videos',
          roles: ['ADMIN', 'STAFF'],
        },
      ],
    },
    {
      labelKey: 'adminHeader.adminLeaveRequests',
      path: '/dashboard/admin-exceptions',
      roles: ['ADMIN', 'STAFF'],
    },
    {
      labelKey: 'adminHeader.scheduleChanges',
      path: '/dashboard/schedule-changes',
      roles: ['ADMIN', 'STAFF'],
    },
  ]

  const [query, setQuery] = useState('')
  const [openSubmenus, setOpenSubmenus] = useState<{ [key: string]: boolean }>(
    {}
  )
  const [notificationOpen, setNotificationOpen] = useState<boolean>(false)
  const [markingAllRead, setMarkingAllRead] = useState<boolean>(false)
  const navigate = useNavigate()

  // Notification hook
  const {
    notifications: notificationData,
    unreadCount,
    isLoading,
    isLoadingMore,
    hasMore,
    markAsRead,
    markAllAsRead,
    loadMoreNotifications,
  } = useNotifications({
    enableWebSocket: true,
    pageSize: 10,
    autoFetch: notificationOpen, // Only fetch when dropdown opens
    pollInterval: 30000, // Backup polling every 30s
  })

  // Filter options based on user role
  const dashboardOptions = useMemo(() => {
    const filterByRole = (options: DashboardOption[]): DashboardOption[] => {
      return options
        .filter(option => option.roles.includes(userRole as UserRole))
        .map(option => {
          if (option.children) {
            return {
              ...option,
              children: filterByRole(option.children),
            }
          }
          return option
        })
        .filter(option => !option.children || option.children.length > 0)
    }

    return filterByRole(allDashboardOptions)
  }, [userRole])

  // Flatten options for search
  const flattenOptions = (
    options: DashboardOption[],
    parent = ''
  ): Array<{ label: string; path: string; fullLabel: string }> => {
    return options.reduce(
      (acc, option) => {
        const label = t(option.labelKey)
        const fullLabel = parent ? `${parent} > ${label}` : label

        if (option.path) {
          acc.push({ label, path: option.path, fullLabel })
        }

        if (option.children) {
          acc.push(...flattenOptions(option.children, fullLabel))
        }

        return acc
      },
      [] as Array<{ label: string; path: string; fullLabel: string }>
    )
  }

  const allLinks = useMemo(
    () => flattenOptions(dashboardOptions),
    [dashboardOptions]
  )

  // Filter based on search query
  const filteredLinks = useMemo(() => {
    return allLinks.filter(
      option =>
        option.label.toLowerCase().includes(query.toLowerCase()) ||
        option.fullLabel.toLowerCase().includes(query.toLowerCase())
    )
  }, [allLinks, query])

  const handleSelect = (path: string) => {
    setQuery('')
    navigate(path)
  }

  const getRoleLabel = (roleName: string | undefined): string => {
    if (!roleName) return ''
    const roleKey = roleName.toLowerCase()
    return t(`roles.${roleKey}`, roleName) // fallback to original if translation not found
  }

  const handleLogout = async () => {
    await logout()
  }

  // Toggle notification dropdown
  const toggleNotifications = () => {
    setNotificationOpen(!notificationOpen)
  }

  // Mark all notifications as read
  const handleMarkAllAsRead = async (): Promise<void> => {
    try {
      setMarkingAllRead(true)
      await markAllAsRead()
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
    } finally {
      setMarkingAllRead(false)
    }
  }

  // Handle notification click
  const handleNotificationClick = async (
    notification: Notification
  ): Promise<void> => {
    // Mark as read if not already read
    if (!notification.isRead) {
      await markAsRead(notification._id)
    }

    // Navigate to action link if available
    if (notification.actionLink) {
      navigate(notification.actionLink)
    }

    // Close dropdown
    setNotificationOpen(false)
  }

  // Close notification dropdown when clicking outside
  React.useEffect(() => {
    if (!notificationOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      // Check if click is outside both the bell button and the dropdown
      if (
        !target.closest('[data-notification-bell]') &&
        !target.closest('[data-notification-dropdown]')
      ) {
        setNotificationOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [notificationOpen])

  const toggleSubmenu = (label: string) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [label]: !prev[label],
    }))
  }

  // Recursive component to render menu items
  const MenuItem: React.FC<{
    option: DashboardOption
    level?: number
  }> = ({ option, level = 0 }) => {
    const hasChildren = option.children && option.children.length > 0
    const isOpen = openSubmenus[option.labelKey]

    if (hasChildren) {
      return (
        <div>
          <button
            onClick={() => toggleSubmenu(option.labelKey)}
            className={cn(
              'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 transition-all text-muted-foreground hover:text-foreground hover:bg-muted',
              level > 0 && 'ml-4'
            )}
          >
            <span className="flex items-center gap-3">
              <span>{t(option.labelKey)}</span>
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform',
                isOpen && 'rotate-180'
              )}
            />
          </button>

          {isOpen && (
            <div className="mt-1 space-y-1">
              {option.children!.map((child, idx) => (
                <MenuItem key={idx} option={child} level={level + 1} />
              ))}
            </div>
          )}
        </div>
      )
    }

    return (
      <Link
        to={option.path!}
        className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 transition-all text-muted-foreground hover:text-foreground hover:bg-muted',
          level > 0 && 'ml-4'
        )}
      >
        {level > 0 && <ChevronRight className="h-3 w-3" />}
        <span>{t(option.labelKey)}</span>
      </Link>
    )
  }

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:h-[60px] lg:px-6">
      {/* Mobile Menu */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="shrink-0 md:hidden">
            <Menu className="h-5 w-5" />
            <span className="sr-only">{t('adminHeader.toggleNavigation')}</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col p-0 w-72">
          {/* Header in Sheet */}
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold">
              {t('adminHeader.navigation')}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t('adminHeader.role')}: {getRoleLabel(userRole)}
            </p>
          </div>

          {/* Scrollable Navigation */}
          <ScrollArea className="flex-1 px-4">
            <nav className="grid gap-2 text-sm font-medium py-4">
              {dashboardOptions.length > 0 ? (
                dashboardOptions.map((item, i) => (
                  <MenuItem key={i} option={item} />
                ))
              ) : (
                <div className="px-3 py-2 text-sm text-muted-foreground">
                  {t('adminHeader.noOptions')}
                </div>
              )}
            </nav>
          </ScrollArea>

          {/* Footer in Sheet with Language Selector */}
          <div className="p-4 border-t mt-auto space-y-2">
            <Button variant="outline" className="w-full" onClick={handleLogout}>
              {t('logout')}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Search Box */}
      <div className="w-full flex-1">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={t('adminHeader.searchPlaceholder')}
            className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          {query.length > 0 && (
            <div className="absolute z-[100] mt-1 w-full max-w-lg max-h-96 bg-white border rounded-md shadow-lg overflow-hidden">
              <ScrollArea className="max-h-96">
                <ul className="py-1">
                  {filteredLinks.length > 0 ? (
                    filteredLinks.map((item, i) => (
                      <li
                        key={i}
                        onClick={() => handleSelect(item.path)}
                        className="cursor-pointer px-4 py-2 hover:bg-gray-100 transition-colors"
                      >
                        <div className="font-medium text-sm">{item.label}</div>
                        {item.fullLabel !== item.label && (
                          <div className="text-xs text-muted-foreground">
                            {item.fullLabel}
                          </div>
                        )}
                      </li>
                    ))
                  ) : (
                    <li className="px-4 py-2 text-gray-500 text-sm">
                      {t('adminHeader.noMatch')}
                    </li>
                  )}
                </ul>
              </ScrollArea>
            </div>
          )}
        </div>
      </div>

      {/* Language Selector - Desktop */}
      <LanguageSwitcher />

      {/* Notification Bell */}
      <div className="relative" data-notification-bell>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleNotifications}
          className="relative"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
          <span className="sr-only">{t('adminHeader.notifications')}</span>
        </Button>

        {/* Notification Dropdown */}
        {notificationOpen && (
          <div
            className="absolute right-0 mt-2 z-50"
            data-notification-dropdown
          >
            <Notifications
              notifications={notificationData || []}
              unreadCount={unreadCount}
              isLoading={isLoading}
              isLoadingMore={isLoadingMore}
              hasMore={hasMore}
              markingAllRead={markingAllRead}
              onMarkAsRead={markAsRead}
              onMarkAllAsRead={handleMarkAllAsRead}
              onNotificationClick={handleNotificationClick}
              onLoadMore={loadMoreNotifications}
            />
          </div>
        )}
      </div>

      {/* User Dropdown */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary" size="icon" className="rounded-full">
            <CircleUser className="h-5 w-5" />
            <span className="sr-only">{t('adminHeader.toggleUserMenu')}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="z-[1000]">
          <DropdownMenuLabel>
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">
                {user?.firstName + ' ' + user?.lastName ||
                  t('adminHeader.myAccount')}
              </p>
              <p className="text-xs leading-none text-muted-foreground">
                {getRoleLabel(userRole)}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate('/profile')}>
            {t('adminHeader.account')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout} className="text-red-600">
            {t('logout')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}

export default Header
