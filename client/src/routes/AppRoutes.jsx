import { Navigate, Route, Routes } from 'react-router-dom'
import AdminDashboard from '../pages/admin/Dashboard.jsx'
import PromoCodesManagement from '../pages/admin/PromoCodesManagement.jsx'
import UsersApprovals from '../pages/admin/UsersApprovals.jsx'
import Auth from '../pages/public/Auth.jsx'
import ForgotPassword from '../pages/public/ForgotPassword.jsx'
import Landing from '../pages/public/Landing.jsx'
import OTPVerification from '../pages/public/OTPVerification.jsx'
import RoleSelection from '../pages/public/RoleSelection.jsx'
import BookingConfirmation from '../pages/customer/BookingConfirmation.jsx'
import Cart from '../pages/customer/Cart.jsx'
import Checkout from '../pages/customer/Checkout.jsx'
import CustomerHome from '../pages/customer/Home.jsx'
import ManageBooking from '../pages/customer/ManageBooking.jsx'
import MyBookings from '../pages/customer/MyBookings.jsx'
import Offers from '../pages/customer/Offers.jsx'
import OrderTracking from '../pages/customer/OrderTracking.jsx'
import Payment from '../pages/customer/Payment.jsx'
import PaymentHistory from '../pages/customer/PaymentHistory.jsx'
import Profile from '../pages/customer/Profile.jsx'
import Review from '../pages/customer/Review.jsx'
import RestaurantMenu from '../pages/customer/RestaurantMenu.jsx'
import SearchFilters from '../pages/customer/SearchFilters.jsx'
import RestaurantOrderDetails from '../pages/restaurant/OrderDetails.jsx'
import RestaurantDashboard from '../pages/restaurant/Dashboard.jsx'
import MenuManagement from '../pages/restaurant/MenuManagement.jsx'
import RiderDashboard from '../pages/rider/Dashboard.jsx'
import DeliveryDetails from '../pages/rider/DeliveryDetails.jsx'
import DeliveryHistory from '../pages/rider/DeliveryHistory.jsx'
import NewAssignment from '../pages/rider/NewAssignment.jsx'
import CustomerLayout from '../layouts/CustomerLayout.jsx'
import DashboardLayout from '../layouts/DashboardLayout.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'

function AppRoutes() {
  return (
    <Routes>
      <Route element={<CustomerLayout />}>
        <Route element={<Landing />} path="/" />
        <Route element={<RoleSelection />} path="/role" />
        <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
          <Route element={<CustomerHome />} path="/customer/home" />
          <Route element={<MyBookings />} path="/customer/bookings" />
          <Route element={<RestaurantMenu />} path="/customer/restaurant/:id" />
          <Route element={<Cart />} path="/customer/cart" />
          <Route element={<Checkout />} path="/customer/checkout" />
          <Route element={<SearchFilters />} path="/customer/search" />
          <Route element={<Payment />} path="/customer/payment" />
          <Route element={<BookingConfirmation />} path="/customer/booking-confirmation/:bookingId" />
          <Route element={<OrderTracking />} path="/customer/tracking/:bookingId" />
          <Route element={<ManageBooking />} path="/customer/bookings/:bookingId/manage" />
          <Route element={<Review />} path="/customer/bookings/:bookingId/review" />
          <Route element={<Offers />} path="/customer/offers" />
          <Route element={<Profile />} path="/customer/profile" />
          <Route element={<PaymentHistory />} path="/customer/payment-history" />
        </Route>
      </Route>
      <Route element={<Auth />} path="/auth/:role" />
      <Route element={<OTPVerification />} path="/auth/verify" />
      <Route element={<ForgotPassword />} path="/forgot-password" />
      <Route element={<ProtectedRoute allowedRoles={['restaurant']} />}>
        <Route element={<DashboardLayout />}>
          <Route element={<RestaurantDashboard />} path="/restaurant/dashboard" />
          <Route element={<MenuManagement />} path="/restaurant/menu" />
          <Route element={<RestaurantOrderDetails />} path="/restaurant/orders/:orderId" />
        </Route>
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['rider']} />}>
        <Route element={<DashboardLayout />}>
          <Route element={<RiderDashboard />} path="/rider/dashboard" />
          <Route element={<NewAssignment />} path="/rider/assignments/:assignmentId" />
          <Route element={<DeliveryDetails />} path="/rider/deliveries/:deliveryId" />
          <Route element={<DeliveryHistory />} path="/rider/history" />
        </Route>
      </Route>
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<DashboardLayout />}>
          <Route element={<AdminDashboard />} path="/admin/dashboard" />
          <Route element={<UsersApprovals />} path="/admin/users" />
          <Route element={<PromoCodesManagement />} path="/admin/promo-codes" />
        </Route>
      </Route>
      <Route element={<Navigate replace to="/" />} path="*" />
    </Routes>
  )
}

export default AppRoutes
