import DashboardComponent from './dashboardComponent'
import TutorDashboardComponent from './tutorDashboardComponent'
import { useUserRole } from '@/redux/hook'

const Dashboard = () => {
  const { userInfo } = useUserRole()

  if (!userInfo) {
    return null
  }

  if (userInfo.roleName === 'TUTOR') {
    return <TutorDashboardComponent user={userInfo} />
  }

  return <DashboardComponent user={userInfo} />
}

export default Dashboard
