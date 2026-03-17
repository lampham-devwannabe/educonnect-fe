import React, { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from './ui/dialog'
import { Input } from './ui/input'
import { Button } from './ui/button'
import axios from '@/services/axios'
import { toast } from '@/hooks/useToast'
import type { User } from '@/models/user'
import { Label } from '@/components/ui/label.tsx'
import { Upload, User as UserIcon } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { uploadImage } from '@/services/api/imageUploadApi'

interface UpdateProfileModalProps {
  isOpen: boolean
  onClose: () => void
  userData: User
  onProfileUpdate?: (updatedData: User) => void
}

export function UpdateProfileModal({
  isOpen,
  onClose,
  userData,
  onProfileUpdate,
}: UpdateProfileModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    address: '',
    dob: undefined as Date | undefined,
    avatar: '',
  })
  const [errors, setErrors] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    address: '',
    dob: '',
    avatar: '',
  })

  // image upload states
  const [previewImage, setPreviewImage] = useState<string | null>(
    userData?.avatar || null
  )
  const [uploading, setUploading] = useState<boolean>(false)
  const [uploadProgress, setUploadProgress] = useState<number>(0)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  // Reset form when user data changes
  useEffect(() => {
    setFormData({
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      email: userData.email || '',
      phoneNumber: userData.phoneNumber || '',
      address: userData.address || '',
      dob: userData.dob ? new Date(userData.dob) : undefined,
      avatar: userData.avatar || '',
    })
    setPreviewImage(userData?.avatar || null)
  }, [userData])

  // Handle input change
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  // Handle phone number change - only allow numeric input
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    // Remove all non-numeric characters
    const numericValue = value.replace(/[^0-9]/g, '')
    setFormData(prev => ({
      ...prev,
      phoneNumber: numericValue,
    }))
  }

  // Handle date change
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = e.target.value
    setFormData(prev => ({
      ...prev,
      dob: dateValue ? new Date(dateValue) : undefined,
    }))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file size (3.6MB = 3.6 * 1024 * 1024 bytes)
    const maxSize = 3.6 * 1024 * 1024
    if (file.size > maxSize) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Image size must be less than 3.6MB',
      })
      e.target.value = ''
      return
    }

    // Store the file for later upload
    setSelectedFile(file)

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewImage(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  // Simple validation
  const validateForm = () => {
    let valid = true
    const newErrors = {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      address: '',
      dob: '',
      avatar: '',
    }

    // First name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required'
      valid = false
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters'
      valid = false
    }

    // Last name validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required'
      valid = false
    } else if (formData.lastName.trim().length < 2) {
      newErrors.lastName = 'Last name must be at least 2 characters'
      valid = false
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
      valid = false
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email'
      valid = false
    }

    // Phone number validation
    if (formData.phoneNumber) {
      // Check if phone number contains only digits
      const phoneRegex = /^[0-9]+$/
      if (!phoneRegex.test(formData.phoneNumber)) {
        newErrors.phoneNumber = 'Phone number must contain only numbers'
        valid = false
      } else if (formData.phoneNumber.length < 10) {
        newErrors.phoneNumber = 'Phone number must be at least 10 digits'
        valid = false
      } else if (formData.phoneNumber.length > 11) {
        newErrors.phoneNumber = 'Phone number must not exceed 11 digits'
        valid = false
      }
    }

    // Date of birth validation - must be at least 18 years old
    if (formData.dob) {
      const today = new Date()
      const birthDate = new Date(formData.dob)
      let age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()

      // Adjust age if birthday hasn't occurred this year yet
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        age--
      }

      if (age < 18) {
        newErrors.dob = 'You must be at least 18 years old'
        valid = false
      }
    }

    setErrors(newErrors)
    return valid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      let avatarUrl = formData.avatar

      if (selectedFile) {
        try {
          setUploading(true)
          avatarUrl = await uploadImage(selectedFile, setUploadProgress)
          setPreviewImage(avatarUrl) // Update preview with uploaded URL
          setUploading(false)
        } catch (error) {
          setUploading(false)
          throw error
        }
      }

      const updateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phoneNumber || undefined,
        address: formData.address || undefined,
        dob: formData.dob ? formData.dob.toISOString() : undefined,
        avatar: avatarUrl || undefined,
      }

      const res = await axios.put(`/users/${userData.userId}`, updateData)

      if (res.data.code === 1000) {
        toast({
          title: 'Success',
          description: 'Profile updated successfully',
        })

        if (onProfileUpdate) {
          const updatedUser: User = {
            ...userData,
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phoneNumber: formData.phoneNumber,
            address: formData.address || undefined,
            dob: formData.dob,
            avatar: avatarUrl,
          }
          onProfileUpdate(updatedUser)
        }

        setSelectedFile(null)
        setUploadProgress(0)
        onClose()
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: res.data.result?.message || 'Update failed',
        })
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message || 'Failed to update profile',
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] z-[1000]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Update Profile
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="image" className="text-sm font-medium">
                Profile Image <span className="text-red-500">*</span>
              </Label>
              <div className="flex items-center space-x-4">
                <div className="relative flex-shrink-0">
                  {previewImage ? (
                    <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-indigo-200">
                      <img
                        src={previewImage || '/placeholder.svg'}
                        alt="Profile preview"
                        className="object-cover w-full h-full"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center border-2 border-dashed border-slate-200">
                      <UserIcon className="h-8 w-8 text-slate-400" />
                    </div>
                  )}
                </div>

                <div className="flex-grow">
                  <label htmlFor="image" className="cursor-pointer">
                    <div className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors">
                      <Upload className="h-4 w-4 text-indigo-500" />
                      <span className="text-sm text-slate-700">
                        {previewImage ? 'Change photo' : 'Upload photo'}
                      </span>
                    </div>
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                  {uploading && (
                    <div className="mt-2">
                      <Progress value={uploadProgress} className="h-1.5" />
                      <p className="text-xs text-slate-500 mt-1">
                        Uploading: {Math.round(uploadProgress)}%
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="firstName" className="text-sm font-medium">
              First Name
            </label>
            <Input
              id="firstName"
              name="firstName"
              placeholder="First name"
              value={formData.firstName}
              onChange={handleChange}
            />
            {errors.firstName && (
              <p className="text-sm text-red-500">{errors.firstName}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="lastName" className="text-sm font-medium">
              Last Name
            </label>
            <Input
              id="lastName"
              name="lastName"
              placeholder="Last name"
              value={formData.lastName}
              onChange={handleChange}
            />
            {errors.lastName && (
              <p className="text-sm text-red-500">{errors.lastName}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm font-medium">
              Phone Number
            </label>
            <Input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              placeholder="Phone number"
              value={formData.phoneNumber}
              onChange={handlePhoneChange}
              maxLength={11}
              inputMode="numeric"
              pattern="[0-9]*"
            />
            {errors.phoneNumber && (
              <p className="text-sm text-red-500">{errors.phoneNumber}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="address" className="text-sm font-medium">
                Address
              </label>
              <Input
                id="address"
                name="address"
                placeholder="Address"
                value={formData.address}
                onChange={handleChange}
              />
              {errors.address && (
                <p className="text-sm text-red-500">{errors.address}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="dob" className="text-sm font-medium">
                Date of Birth
              </label>
              <Input
                id="dob"
                name="dob"
                type="date"
                value={
                  formData.dob ? formData.dob.toISOString().split('T')[0] : ''
                }
                onChange={handleDateChange}
                max={new Date().toISOString().split('T')[0]}
              />
              {errors.dob && (
                <p className="text-sm text-red-500">{errors.dob}</p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              onClick={onClose}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="bg-blue-500 hover:bg-blue-600 text-white disabled:bg-blue-300"
            >
              {isLoading ? 'Updating...' : 'Update Profile'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
