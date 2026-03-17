import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from '@/hooks/useToast'
import { createUser } from '@/services/api/adminUserApi'
import { getRoles } from '@/services/api/roleApi'
import type { CreateUserRequest, Role } from '@/models/user'
import { message } from '@/constants/const'

const userFormSchema = z.object({
  username: z.string().min(3, {
    message: 'Username must be at least 3 characters.',
  }),
  email: z.email({
    message: message.INVALID_EMAIL,
  }),
  password: z.string().min(6, {
    message: message.PASSWORD_MIN_LENGTH,
  }),
  firstName: z.string().min(1, {
    message: 'First name is required.',
  }),
  lastName: z.string().min(1, {
    message: 'Last name is required.',
  }),
  phoneNumber: z
    .string()
    .optional()
    .refine(
      val => {
        if (!val || val.trim() === '') return true
        // Vietnamese phone number format: starts with 0, followed by 9 or 10 digits
        // Or international format: +84 followed by 9 digits
        const phoneRegex = /^(\+84|0)(\d{9,10})$/
        return phoneRegex.test(val.replace(/[\s-]/g, ''))
      },
      {
        message:
          'Invalid phone number format. Use Vietnamese format (0xxxxxxxxx or +84xxxxxxxxx)',
      }
    ),
  address: z.string().optional(),
  dob: z.string().optional(),
  loginType: z.enum(['manual', 'google', 'facebook']),
  roleName: z.string().min(1, {
    message: 'Role is required.',
  }),
})

type UserFormValues = z.infer<typeof userFormSchema>

const AddNewUser = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [roles, setRoles] = useState<Role[]>([])
  const [isLoadingRoles, setIsLoadingRoles] = useState<boolean>(true)

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phoneNumber: '',
      address: '',
      dob: '',
      loginType: 'manual',
      roleName: '',
    },
  })

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setIsLoadingRoles(true)
        const response = await getRoles({ page: 0, size: 100 })
        setRoles(response.content)

        // Set default role if available
        if (response.content.length > 0) {
          const defaultRole =
            response.content.find(r => r.name === 'STUDENT') ||
            response.content[0]
          form.setValue('roleName', defaultRole.name)
        }
      } catch (error) {
        console.error('Error fetching roles:', error)
        toast({
          title: t('admin.user.addUser.failedToLoadRoles'),
          description: t('admin.user.addUser.pleaseRefresh'),
          variant: 'destructive',
        })
      } finally {
        setIsLoadingRoles(false)
      }
    }

    fetchRoles()
  }, [form, t])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setAvatarFile(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const onSubmit = async (data: UserFormValues) => {
    try {
      setIsSubmitting(true)
      toast({
        title: t('admin.user.addUser.creatingUser'),
        description: avatarFile
          ? t('admin.user.addUser.uploadingAvatar')
          : undefined,
        variant: 'default',
      })

      const createUserData: CreateUserRequest = {
        username: data.username,
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
        address: data.address,
        dob: data.dob,
        loginType: data.loginType,
        roleName: data.roleName,
      }

      const createdUser = await createUser(
        createUserData,
        avatarFile || undefined
      )

      toast({
        title: t('admin.user.addUser.userCreatedSuccess'),
        description: `${t('admin.user.addUser.userId')}: ${createdUser.userId}`,
        variant: 'default',
      })

      navigate('/dashboard/user')
    } catch (error) {
      console.error('Error creating user:', error)
      toast({
        title: t('admin.user.addUser.failedToCreateUser'),
        description:
          error instanceof Error
            ? error.message
            : t('admin.user.addUser.pleaseTryAgain'),
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto p-6">
        <div className="space-y-6">
          {/* Header */}
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold">
              {t('admin.user.addUser.title')}
            </h1>
            <p className="text-sm text-gray-500">
              {t('admin.user.addUser.subtitle')}
            </p>
          </div>

          {/* Form */}
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-8 border border-gray-200 rounded-lg p-6"
            >
              {/* Profile Image Section */}
              <div className="grid grid-cols-3 gap-8">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    {t('admin.user.addUser.profileImage')}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {t('admin.user.addUser.profileImageDesc')}
                  </p>
                </div>
                <div className="col-span-2 flex items-start gap-6">
                  <div className="h-20 w-20 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        className="h-full w-full object-cover"
                        alt="Profile preview"
                      />
                    ) : (
                      <svg
                        className="h-10 w-10 text-gray-300"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-sm"
                      onClick={() =>
                        document.getElementById('profile-image')?.click()
                      }
                    >
                      {avatarFile
                        ? t('admin.user.addUser.changeImage')
                        : t('admin.user.addUser.selectImage')}
                    </Button>
                    <input
                      id="profile-image"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageChange}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Optional: square image 300×300px
                    </p>
                  </div>
                </div>
              </div>

              {/* Account Information Section */}
              <div className="grid grid-cols-3 gap-8">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    {t('admin.user.addUser.accountInformation')}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {t('admin.user.addUser.accountInformationDesc')}
                  </p>
                </div>
                <div className="col-span-2 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">
                            {t('admin.user.addUser.usernameLabel')}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="johndoe"
                              className="h-9"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">
                            {t('admin.user.addUser.emailLabel')}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="john@example.com"
                              type="email"
                              className="h-9"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">
                            {t('admin.user.addUser.passwordLabel')}
                          </FormLabel>
                          <FormControl>
                            <PasswordInput
                              placeholder="••••••••"
                              className="h-9"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="roleName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">
                            {t('admin.user.addUser.roleLabel')}
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                            disabled={isLoadingRoles}
                          >
                            <FormControl>
                              <SelectTrigger className="h-9">
                                <SelectValue
                                  placeholder={
                                    isLoadingRoles
                                      ? t('admin.user.addUser.loadingRoles')
                                      : t('admin.user.addUser.selectRole')
                                  }
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {roles.map(role => (
                                <SelectItem key={role.name} value={role.name}>
                                  {role.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Personal Information Section */}
              <div className="grid grid-cols-3 gap-8">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    {t('admin.user.addUser.personalInformation')}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {t('admin.user.addUser.personalInformationDesc')}
                  </p>
                </div>
                <div className="col-span-2 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">
                            {t('admin.user.addUser.firstNameLabel')}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="John"
                              className="h-9"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">
                            {t('admin.user.addUser.lastNameLabel')}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Doe"
                              className="h-9"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phoneNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">
                            {t('admin.user.addUser.phoneNumberLabel')}{' '}
                            <span className="text-xs text-gray-400 font-normal">
                              {t('admin.user.addUser.optional')}
                            </span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="+1 (555) 123-4567"
                              className="h-9"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="dob"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium">
                            {t('admin.user.addUser.dateOfBirthLabel')}{' '}
                            <span className="text-xs text-gray-400 font-normal">
                              {t('admin.user.addUser.optional')}
                            </span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              placeholder="YYYY-MM-DD"
                              className="h-9"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Additional Details Section */}
              <div className="grid grid-cols-3 gap-8">
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    {t('admin.user.addUser.additionalDetails')}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {t('admin.user.addUser.additionalDetailsDesc')}
                  </p>
                </div>
                <div className="col-span-2">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">
                          {t('admin.user.addUser.addressLabel')}{' '}
                          <span className="text-xs text-gray-400 font-normal">
                            {t('admin.user.addUser.optional')}
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="123 Main St, City, Country"
                            className="h-9"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-2 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/dashboard/user')}
                  className="h-9"
                >
                  {t('admin.user.addUser.cancel')}
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || isLoadingRoles}
                  className="bg-blue-900 text-white hover:bg-blue-800 h-9"
                >
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {t('admin.user.addUser.createUser')}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  )
}

export default AddNewUser
