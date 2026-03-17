import React from 'react'
import Footer from '@/components/footer'
import NavbarComponent from '@/components/navbarComponent'
import { CartProvider } from '@/utils/CartContext'
// import NavbarBottomComponent from '@/components/navbarBottomComponent'
import { ChatWidget } from '@/components/chat/chat-widget'
import { useAuth } from '@/providers/AuthProvider'
import { EmailVerificationBanner } from '@/components/ui/emailVerificationBanner'
import { BookingRequestBanner } from '@/components/ui/bookingRequestBanner'
import { useUserRole } from '@/redux/hook'

interface LayoutProps {
  children: React.ReactNode
}

const PublicLayout: React.FC<LayoutProps> = ({ children }) => {
  const { emailVerified } = useAuth()
  const { userInfo } = useUserRole()
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <div className="sticky top-0 z-[999]">
          <NavbarComponent />
          {emailVerified === false && userInfo && <EmailVerificationBanner />}
          {userInfo && <BookingRequestBanner />}
        </div>
        <main className="flex-1">{children}</main>
        {/* <NavbarBottomComponent /> */}
        <Footer />
      </div>
      <ChatWidget />
    </CartProvider>
  )
}

export default PublicLayout
