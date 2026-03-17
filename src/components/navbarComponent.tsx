import React from 'react'
import Navbar from './navbar'

import { useUserRole } from '@/redux/hook'

const NavbarComponent: React.FC = () => {
  const { userInfo } = useUserRole()

  return (
    <div>
      <Navbar user={userInfo} />
    </div>
  )
}

export default NavbarComponent
