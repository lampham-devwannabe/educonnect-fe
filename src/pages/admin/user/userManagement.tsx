import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Loader2,
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import { Badge } from '@/components/ui/badge'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { toast } from '@/hooks/useToast'
import { getUsers, toggleUserStatus } from '@/services/api/adminUserApi'
import type { User as UserResponse } from '@/models/user'
import { useTranslation } from 'react-i18next'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import UserDetailModal from '@/pages/admin/user/userDetailModal'
import { useSelector } from 'react-redux'
import type { RootState } from '@/redux/store'
import { roles } from '@/constants/const'

export default function UserManagementPage() {
  const [users, setUsers] = useState<UserResponse[]>([])
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [totalPages, setTotalPages] = useState<number>(1)
  const [totalElements, setTotalElements] = useState<number>(0)
  const [pageSize, setPageSize] = useState<number>(10)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  // Filter states
  const [filterFirstName, setFilterFirstName] = useState<string>('')
  const [filterLastName, setFilterLastName] = useState<string>('')
  const [filterPhoneNumber, setFilterPhoneNumber] = useState<string>('')
  const [filterEmail, setFilterEmail] = useState<string>('')
  const [filterRoleName, setFilterRoleName] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('userId')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false)
  const [userToDelete, setUserToDelete] = useState<UserResponse | null>(null)
  const [isDeleting, setIsDeleting] = useState<boolean>(false)
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false)
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const currentUser = useSelector((state: RootState) => state.user.currentUser)

  const { t } = useTranslation()

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = []
    const maxVisible = 5

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i)
    }

    pages.push(0)

    if (currentPage > 3) {
      pages.push('ellipsis')
    }

    const start = Math.max(1, currentPage - 2)
    const end = Math.min(totalPages - 2, currentPage)

    for (let i = start; i <= end; i++) {
      pages.push(i)
    }

    if (currentPage < totalPages - 3) {
      pages.push('ellipsis')
    }

    if (totalPages > 1) {
      pages.push(totalPages - 1)
    }

    return pages
  }

  const loadUsers = async () => {
    try {
      setIsLoading(true)
      const result = await getUsers({
        page: currentPage - 1,
        size: pageSize,
        firstName: filterFirstName || undefined,
        lastName: filterLastName || undefined,
        phoneNumber: filterPhoneNumber || undefined,
        email: filterEmail || undefined,
        roleName: filterRoleName !== 'all' ? filterRoleName : undefined,
        sortBy,
        direction: sortDirection,
      })

      setUsers(result.content)
      setTotalPages(result.totalPages)
      setTotalElements(result.totalElements)
    } catch (error) {
      console.error('Error loading users:', error)
      toast({
        title: 'Failed to load users',
        description:
          error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      })
      setUsers([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [currentPage, pageSize])

  const handleSearch = () => {
    setCurrentPage(1)
    loadUsers()
  }

  const handleClearFilters = () => {
    setFilterFirstName('')
    setFilterLastName('')
    setFilterPhoneNumber('')
    setFilterEmail('')
    setFilterRoleName('all')
    setSortBy('userId')
    setSortDirection('desc')
    setCurrentPage(1)
    loadUsers()
  }

  // Handle delete
  const handleDeleteClick = (user: UserResponse) => {
    setUserToDelete(user)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!userToDelete) return

    try {
      setIsDeleting(true)
      await toggleUserStatus(userToDelete.userId)
      toast({
        title: userToDelete.isDeleted
          ? 'User enabled successfully'
          : 'User disabled successfully',
        variant: 'default',
      })
      setDeleteDialogOpen(false)
      setUserToDelete(null)
      await loadUsers()
    } catch (error) {
      console.error('Error toggling user status:', error)
      toast({
        title: 'Failed to update user status',
        description:
          error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role?.toLowerCase()) {
      case roles.ADMIN.toLowerCase():
        return 'orange'
      case roles.TUTOR.toLowerCase():
        return 'purple'
      case roles.STUDENT.toLowerCase():
        return 'blue'
      case roles.STAFF.toLowerCase():
        return 'green'
      default:
        return 'outline'
    }
  }

  const getRoleDisplayName = (role: string) => {
    switch (role?.toLowerCase()) {
      case roles.ADMIN.toLowerCase():
        return t('roles.admin')
      case roles.TUTOR.toLowerCase():
        return t('roles.tutor')
      case roles.STUDENT.toLowerCase():
        return t('roles.student')
      case roles.STAFF.toLowerCase():
        return t('roles.staff')
      default:
        return role
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <Users className="h-8 w-8 text-orange-600" />
            {t('admin.user.title')}
          </h1>
          <p className="text-gray-600 mt-1">{t('admin.user.subtitle')}</p>
        </div>
        <Link to="/dashboard/user/add">
          <Button className="bg-orange-600 hover:bg-orange-700 text-white">
            <Plus className="h-4 w-4 mr-2 text-white" />
            {t('admin.user.addUserButton')}
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-4">
            {/* Filter Form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4 max-w-full">
              {/* First Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.user.firstName')}
                </label>
                <Input
                  placeholder={t('admin.user.firstNamePlaceholder')}
                  value={filterFirstName}
                  onChange={e => setFilterFirstName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Last Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.user.lastName')}
                </label>
                <Input
                  placeholder={t('admin.user.lastNamePlaceholder')}
                  value={filterLastName}
                  onChange={e => setFilterLastName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.user.email')}
                </label>
                <Input
                  type="email"
                  placeholder={t('admin.user.emailPlaceholder')}
                  value={filterEmail}
                  onChange={e => setFilterEmail(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Phone Number */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.user.phone')}
                </label>
                <Input
                  placeholder={t('admin.user.phonePlaceholder')}
                  value={filterPhoneNumber}
                  onChange={e => setFilterPhoneNumber(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  className="w-full"
                />
              </div>

              {/* Role Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.user.role')}
                </label>
                <Select
                  value={filterRoleName}
                  onValueChange={setFilterRoleName}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t('admin.user.selectRole')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      {t('admin.user.allRoles')}
                    </SelectItem>
                    <SelectItem value="ADMIN">{t('roles.admin')}</SelectItem>
                    <SelectItem value="TUTOR">{t('roles.tutor')}</SelectItem>
                    <SelectItem value="STUDENT">
                      {t('roles.student')}
                    </SelectItem>
                    <SelectItem value="STAFF">{t('roles.staff')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Sort By */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  {t('admin.user.sortBy')}
                </label>
                <Select
                  value={`${sortBy}-${sortDirection}`}
                  onValueChange={value => {
                    const [field, dir] = value.split('-')
                    setSortBy(field)
                    setSortDirection(dir as 'asc' | 'desc')
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t('admin.user.sortBy')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="userId-desc">
                      {t('admin.user.newestFirst')}
                    </SelectItem>
                    <SelectItem value="userId-asc">
                      {t('admin.user.oldestFirst')}
                    </SelectItem>
                    <SelectItem value="firstName-asc">
                      {t('admin.user.firstNameAZ')}
                    </SelectItem>
                    <SelectItem value="firstName-desc">
                      {t('admin.user.firstNameZA')}
                    </SelectItem>
                    <SelectItem value="lastName-asc">
                      {t('admin.user.lastNameAZ')}
                    </SelectItem>
                    <SelectItem value="lastName-desc">
                      {t('admin.user.lastNameZA')}
                    </SelectItem>
                    <SelectItem value="email-asc">
                      {t('admin.user.emailAZ')}
                    </SelectItem>
                    <SelectItem value="email-desc">
                      {t('admin.user.emailZA')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <Button
                onClick={handleSearch}
                className="bg-orange-600 hover:bg-orange-700 text-white w-full sm:w-auto"
              >
                <Search className="h-4 w-4 mr-2" />
                {t('admin.common.search')}
              </Button>
              <Button
                onClick={handleClearFilters}
                variant="outline"
                className="w-full sm:w-auto"
              >
                {t('admin.user.clearFilters')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-orange-600" />
            </div>
          ) : !users || users.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-lg font-semibold mb-1">
                {t('admin.user.noUsersFound')}
              </p>
              <p className="text-sm text-muted-foreground">
                {filterFirstName ||
                filterLastName ||
                filterEmail ||
                filterPhoneNumber ||
                filterRoleName !== 'all'
                  ? t('admin.user.tryAdjustingSearch')
                  : t('admin.user.getStarted')}
              </p>
              {!filterFirstName &&
                !filterLastName &&
                !filterEmail &&
                !filterPhoneNumber &&
                filterRoleName === 'all' && (
                  <Link to="/dashboard/user/add">
                    <Button className="mt-4">
                      <Plus className="w-4 h-4 mr-2" />
                      {t('admin.user.addUser')}
                    </Button>
                  </Link>
                )}
            </div>
          ) : (
            <>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('admin.user.avatar')}</TableHead>
                      <TableHead>{t('admin.user.name')}</TableHead>
                      <TableHead>{t('admin.user.email')}</TableHead>
                      <TableHead>{t('admin.user.phone')}</TableHead>
                      <TableHead>{t('admin.user.role')}</TableHead>
                      <TableHead className="text-right">
                        {t('admin.common.actions')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map(user => (
                      <TableRow
                        key={user.userId}
                        className={
                          user.isDeleted ? 'opacity-50 bg-gray-50' : ''
                        }
                      >
                        <TableCell>
                          <div className="flex items-center justify-center">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={`${user.firstName} ${user.lastName}`}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-full border overflow-hidden flex items-center justify-center bg-muted">
                                <span className="text-2xl font-semibold text-muted-foreground">
                                  {user.firstName?.charAt(0)?.toUpperCase() ||
                                    'U'}
                                </span>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span>
                              {user.firstName} {user.lastName}
                            </span>
                            {user.isDeleted && (
                              <Badge variant="destructive" className="text-xs">
                                {t('admin.user.deleted')}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.phoneNumber || '-'}</TableCell>
                        <TableCell>
                          <Badge
                            variant={getRoleBadgeVariant(user.roleName || '')}
                          >
                            {getRoleDisplayName(user.roleName || '')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40">
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedUserId(user.userId)
                                  setDetailModalOpen(true)
                                }}
                              >
                                <Eye className="h-4 w-4 mr-2" />
                                {t('admin.common.viewDetails')}
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                onClick={() => handleDeleteClick(user)}
                                className={
                                  user.isDeleted
                                    ? 'text-green-600'
                                    : 'text-red-600'
                                }
                                disabled={
                                  user.userId === currentUser?.userId &&
                                  !user.isDeleted
                                }
                              >
                                {user.isDeleted ? (
                                  <>
                                    <UserCheck className="h-4 w-4 mr-2" />
                                    {t('admin.user.enable')}
                                  </>
                                ) : (
                                  <>
                                    <UserX className="h-4 w-4 mr-2" />
                                    {user.userId === currentUser?.userId ||
                                    user.roleName === roles.ADMIN
                                      ? t('admin.user.unavailable')
                                      : t('admin.user.disable')}
                                  </>
                                )}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {t('admin.common.pageSize')}:
                    </span>
                    <Select
                      value={pageSize.toString()}
                      onValueChange={value => {
                        setPageSize(Number(value))
                        setCurrentPage(1)
                      }}
                    >
                      <SelectTrigger className="w-[100px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                        <SelectItem value="50">50</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          onClick={() => setCurrentPage(prev => prev - 1)}
                          className={
                            currentPage === 1
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>

                      {getPageNumbers().map((page, index) => (
                        <PaginationItem key={index}>
                          {page === 'ellipsis' ? (
                            <PaginationEllipsis />
                          ) : (
                            <PaginationLink
                              onClick={() => setCurrentPage(page + 1)}
                              isActive={currentPage === page + 1}
                              className="cursor-pointer"
                            >
                              {page + 1}
                            </PaginationLink>
                          )}
                        </PaginationItem>
                      ))}

                      <PaginationItem>
                        <PaginationNext
                          onClick={() => setCurrentPage(prev => prev + 1)}
                          className={
                            currentPage >= totalPages
                              ? 'pointer-events-none opacity-50'
                              : 'cursor-pointer'
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>

                  <div className="text-sm text-muted-foreground">
                    {t('admin.common.showing')}{' '}
                    <strong>{(currentPage - 1) * pageSize + 1}</strong>{' '}
                    {t('admin.common.to')}{' '}
                    <strong>
                      {Math.min(currentPage * pageSize, totalElements)}
                    </strong>{' '}
                    {t('admin.common.of')} <strong>{totalElements}</strong>{' '}
                    {t('admin.user.users')}
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {userToDelete?.isDeleted
                ? t('admin.user.enableUser')
                : t('admin.user.disableUser')}
              ?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {userToDelete?.isDeleted
                ? `This will enable the user "${userToDelete?.firstName} ${userToDelete?.lastName}" (${userToDelete?.email}) and restore their access.`
                : `This will disable the user "${userToDelete?.firstName} ${userToDelete?.lastName}" (${userToDelete?.email}) and revoke their access.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              {t('admin.common.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isDeleting}
              className={
                userToDelete?.isDeleted
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-destructive hover:bg-destructive/90'
              }
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {userToDelete?.isDeleted
                ? t('admin.user.enable')
                : t('admin.user.disable')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/*User detail Modal*/}
      <UserDetailModal
        userId={selectedUserId}
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
      />
    </div>
  )
}
