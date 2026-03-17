import React from 'react'
import NavbarBottom from './navbarBottom'
import { useUserRole } from '@/redux/hook'

const NavbarBottomComponent: React.FC = () => {
  const { userInfo } = useUserRole()

  return (
    <div className="container">
      <NavbarBottom user={userInfo} />
    </div>
  )
}

export default NavbarBottomComponent
