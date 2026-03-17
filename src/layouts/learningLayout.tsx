import React from 'react'
import NavbarComponent from '@/components/navbarComponent'
import { CartProvider } from '@/utils/CartContext'
import { ChatWidget } from '@/components/chat/chat-widget'

interface LearningLayoutProps {
  children: React.ReactNode
}

const LearningLayout: React.FC<LearningLayoutProps> = ({ children }) => {
  return (
    <CartProvider>
      <div className="flex flex-col h-screen">
        <div className="fixed top-0 left-0 right-0">
          <NavbarComponent />
        </div>
        {/* Main content với padding-top để tránh bị navbar che - NavbarTop ~48px + NavbarComponent lg:90px/60px */}
        <main className="flex-1  pt-[60px] lg:pt-[135px]">{children}</main>
        <ChatWidget />
      </div>
    </CartProvider>
  )
}

export default LearningLayout
