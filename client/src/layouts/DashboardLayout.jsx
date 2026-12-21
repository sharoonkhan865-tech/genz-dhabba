import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-surface md:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout
