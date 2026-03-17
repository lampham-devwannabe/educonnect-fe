import React from 'react'
import '../styles/admin.css'
import Sidebar from '@/components/sidebar'
import Header from '@/components/adminHeader.tsx'
import { useUserRole } from '@/redux/hook'
import type { User } from '@/models/user'
import { useAuth } from '@/providers/AuthProvider'
import { EmailVerificationBanner } from '@/components/ui/emailVerificationBanner'
import { BookingRequestBanner } from '@/components/ui/bookingRequestBanner'

interface AdminLayoutProps {
  children: React.ReactNode
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { userInfo } = useUserRole()
  const { isAuthenticated } = useAuth()
  return (
    <div>
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <Sidebar user={userInfo as User} />
        <div className="flex flex-col">
          <div className="sticky top-0 z-[999]">
            <Header user={userInfo as User} />
            {isAuthenticated && <EmailVerificationBanner />}
            {isAuthenticated && <BookingRequestBanner />}
          </div>
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  )
}

export default AdminLayout
