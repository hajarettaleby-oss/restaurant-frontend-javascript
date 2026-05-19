import { Routes, Route, Outlet } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'

// Layouts
import PublicLayout    from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'
import AdminLayout     from './layouts/AdminLayout'

// Public Pages
import Home        from './pages/Home'
import Menu        from './pages/Menu'
import Cart        from './pages/Cart'
import Reservation from './pages/Reservation'
import Reviews     from './pages/Reviews'
import Login       from './pages/Login'
import Register    from './pages/Register'
import Checkout    from './pages/Checkout'

// Client Dashboard Pages
import ClientDashboard    from './pages/client/Dashboard'
import ClientOrders       from './pages/client/Orders'
import ClientReservations from './pages/client/Reservations'
import ClientFavorites    from './pages/client/Favorites'
import ClientProfile      from './pages/client/Profile'

// Admin Pages
import AdminDashboard    from './pages/admin/Dashboard'
import AdminOrders       from './pages/admin/Orders'
import AdminEmployees    from './pages/admin/Employees'
import AdminReservations from './pages/admin/Reservations'
import AdminReviews      from './pages/admin/Reviews'
import AdminVIP          from './pages/admin/VIP'
import AdminInventory    from './pages/admin/Inventory'
import AdminTables       from './pages/admin/Tables'
import AdminSuppliers    from './pages/admin/Suppliers'
import AdminIngredients  from './pages/admin/Ingredients'
import AdminRecipes      from './pages/admin/Recipes'
import AdminAttendance   from './pages/admin/Attendance'
import AdminActivityLogs from './pages/admin/ActivityLogs'

// Chef Pages
import ChefOrders             from './pages/chef/Orders'
import ChefRecipe             from './pages/chef/Recipe'
import ChefLowStock           from './pages/chef/LowStock'
import { ChefWorkload, ChefSchedule } from './pages/chef/WorkloadSchedule'

// Waiter Pages
import WaiterOrders    from './pages/waiter/Orders'
import WaiterTableInfo from './pages/waiter/TableInfo'

// Cashier Pages
import CashierPayments from './pages/cashier/Payments'

// Guards
import ProtectedRoute from './components/guards/ProtectedRoute'
import RoleGuard      from './components/guards/RoleGuard'

function App() {
  return (
    <AnimatePresence mode="wait">
      <Routes>

        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/"            element={<Home />} />
          <Route path="/menu"        element={<Menu />} />
          <Route path="/cart"        element={<Cart />} />
          <Route path="/checkout"    element={<Checkout />} />
          <Route path="/reservation" element={<Reservation />} />
          <Route path="/reviews"     element={<Reviews />} />
          <Route path="/login"       element={<Login />} />
          <Route path="/register"    element={<Register />} />
        </Route>

        {/* Client Dashboard Routes */}
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard"              element={<ClientDashboard />} />
          <Route path="/dashboard/orders"       element={<ClientOrders />} />
          <Route path="/dashboard/reservations" element={<ClientReservations />} />
          <Route path="/dashboard/favorites"    element={<ClientFavorites />} />
          <Route path="/dashboard/profile"      element={<ClientProfile />} />
        </Route>

        {/* Admin Routes — all use AdminLayout */}
        <Route element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={['admin']}>
              <AdminLayout />
            </RoleGuard>
          </ProtectedRoute>
        }>
          <Route path="/admin"               element={<AdminDashboard />} />
          <Route path="/admin/orders"        element={<AdminOrders />} />
          <Route path="/admin/employees"     element={<AdminEmployees />} />
          <Route path="/admin/reservations"  element={<AdminReservations />} />
          <Route path="/admin/reviews"       element={<AdminReviews />} />
          <Route path="/admin/vip"           element={<AdminVIP />} />
          <Route path="/admin/inventory"     element={<AdminInventory />} />
          <Route path="/admin/tables"        element={<AdminTables />} />
          <Route path="/admin/suppliers"     element={<AdminSuppliers />} />
          <Route path="/admin/ingredients"   element={<AdminIngredients />} />
          <Route path="/admin/recipes"       element={<AdminRecipes />} />
          <Route path="/admin/attendance"    element={<AdminAttendance />} />
          <Route path="/admin/activity-logs" element={<AdminActivityLogs />} />
        </Route>

        {/* Chef Routes */}
        <Route element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={['chef', 'admin']}>
              <AdminLayout />
            </RoleGuard>
          </ProtectedRoute>
        }>
          <Route path="/chef"          element={<ChefOrders />} />
          <Route path="/chef/recipes"  element={<ChefRecipe />} />
          <Route path="/chef/lowstock" element={<ChefLowStock />} />
          <Route path="/chef/workload" element={<ChefWorkload />} />
          <Route path="/chef/schedule" element={<ChefSchedule />} />
        </Route>

        {/* Waiter Routes */}
        <Route element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={['waiter', 'admin']}>
              <AdminLayout />
            </RoleGuard>
          </ProtectedRoute>
        }>
          <Route path="/waiter"          element={<WaiterOrders />} />
          <Route path="/waiter/tables"   element={<WaiterTableInfo />} />
          <Route path="/waiter/schedule" element={<WaiterOrders />} />
        </Route>

        {/* Cashier Routes */}
        <Route element={
          <ProtectedRoute>
            <RoleGuard allowedRoles={['cashier', 'admin']}>
              <AdminLayout />
            </RoleGuard>
          </ProtectedRoute>
        }>
          <Route path="/cashier" element={<CashierPayments />} />
        </Route>

      </Routes>
    </AnimatePresence>
  )
}

export default App