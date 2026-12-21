import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'

function CustomerLayout() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  )
}

export default CustomerLayout
