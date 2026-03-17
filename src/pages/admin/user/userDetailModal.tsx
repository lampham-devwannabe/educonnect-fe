import { useState, useEffect } from 'react'
import { Loader2, Mail, Phone, MapPin, Shield, Key } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { toast } from '@/hooks/useToast'
import { getUserById } from '@/services/api/adminUserApi'
import type { User } from '@/models/user'
import { roles } from '@/constants/const'

interface UserDetailModalProps {
  userId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function UserDetailModal({
  userId,
  open,
  onOpenChange,
}: UserDetailModalProps) {
  const { t } = useTranslation()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  useEffect(() => {
    const loadUser = async () => {
      if (!userId || !open) {
        return
      }

      try {
        setIsLoading(true)
        const userData = await getUserById(userId)
        setUser(userData)
      } catch (error) {
        console.error('Error loading user:', error)
        toast({
          title: t('admin.user.userDetail.errorLoadingUser'),
          description:
            error instanceof Error
              ? error.message
              : t('admin.user.userDetail.pleaseTryAgain'),
          variant: 'destructive',
        })
        onOpenChange(false)
      } finally {
        setIsLoading(false)
      }
    }

    loadUser()
  }, [userId, open, onOpenChange])

  const getRoleBadgeVariant = (role: string) => {
    const upperRole = role?.toUpperCase()

    if (upperRole === roles.ADMIN) {
      return 'destructive'
    }
    if (upperRole === roles.TUTOR) {
      return 'default'
    }
    if (upperRole === roles.STAFF) {
      return 'secondary'
    }
    return 'outline'
  }

  const getAuthTypeBadge = (authType: string) => {
    const lowerType = authType?.toLowerCase()

    if (lowerType === 'google') {
      return <Badge variant="outline">Google</Badge>
    }
    if (lowerType === 'facebook') {
      return <Badge variant="outline">Facebook</Badge>
    }
    return <Badge variant="outline">Manual</Badge>
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold">
              {t('admin.user.userDetail.title')}
            </DialogTitle>
          </div>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : user ? (
          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr]">
            {/* Left Section - Profile */}
            <div className="flex flex-col items-center py-8 px-6 border-r bg-gray-50">
              <div className="h-32 w-32 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden mb-4">
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    className="h-full w-full object-cover"
                    alt={`${user.firstName} ${user.lastName}`}
                  />
                ) : (
                  <span className="text-4xl font-semibold text-gray-500">
                    {user.firstName?.charAt(0)?.toUpperCase()}
                    {user.lastName?.charAt(0)?.toUpperCase()}
                  </span>
                )}
              </div>
              <h2 className="text-xl font-semibold text-gray-900 text-center">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-sm text-gray-500 mt-1">@{user.username}</p>
              <Badge
                variant={getRoleBadgeVariant(user.roleName || '')}
                className="mt-3"
              >
                {user.roleName}
              </Badge>
            </div>

            {/* Right Section - Details */}
            <div className="py-6 px-8">
              <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                {/* Email */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Mail className="h-4 w-4" />
                    <span className="font-medium">
                      {t('admin.user.userDetail.email')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-900">{user.email}</p>
                </div>

                {/* Phone Number */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Phone className="h-4 w-4" />
                    <span className="font-medium">
                      {t('admin.user.userDetail.phoneNumber')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-900">
                    {user.phoneNumber || t('admin.user.userDetail.notProvided')}
                  </p>
                </div>

                {/* Role */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Shield className="h-4 w-4" />
                    <span className="font-medium">
                      {t('admin.user.userDetail.role')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-900">{user.roleName}</p>
                </div>

                {/* Authentication Type */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <Key className="h-4 w-4" />
                    <span className="font-medium">
                      {t('admin.user.userDetail.authenticationType')}
                    </span>
                  </div>
                  <div>{getAuthTypeBadge(user.loginType || 'manual')}</div>
                </div>

                {/* Address - Full Width */}
                <div className="col-span-2 space-y-1">
                  <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                    <MapPin className="h-4 w-4" />
                    <span className="font-medium">
                      {t('admin.user.userDetail.address')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-900">
                    {user.address || t('admin.user.userDetail.notProvided')}
                  </p>
                </div>
              </div>

              {/* Bottom Section */}
              <div className="grid grid-cols-2 gap-x-12 gap-y-6 mt-8 pt-6 border-t">
                {/* Account Status */}
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-gray-700">
                    {t('admin.user.userDetail.accountStatus')}
                  </h3>
                  <Badge
                    className={
                      user.isDeleted
                        ? 'bg-red-100 text-red-700 hover:bg-red-100'
                        : 'bg-green-100 text-green-700 hover:bg-green-100'
                    }
                  >
                    {user.isDeleted
                      ? t('admin.user.userDetail.disabled')
                      : t('admin.user.userDetail.enabled')}
                  </Badge>
                </div>

                {/* Account Created */}
                {user.createdAt ? (
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-gray-700">
                      {t('admin.user.userDetail.accountCreated')}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
