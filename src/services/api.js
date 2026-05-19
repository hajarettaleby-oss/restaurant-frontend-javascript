import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

API.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect to login if 401 comes from auth-related endpoints
    if (error.response?.status === 401) {
      const url = error.config?.url || ''
      const isAuthEndpoint = url.includes('/login') || url.includes('/profile')
      if (isAuthEndpoint) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

// ── AUTH ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:           (credentials) => API.post('/login', credentials),
  register:        (userData)    => API.post('/register', userData),
  logout:          ()            => API.post('/logout'),
  getProfile:      ()            => API.get('/profile'),
  updateProfile:   (data)        => API.put('/auth/profile', data),
  changePassword:  (data)        => API.put('/auth/password', data),
}

// ── MENU ──────────────────────────────────────────────────────────────────────
export const menuAPI = {
  getItems:      (params)   => API.get('/menu/items', { params }),
  getItem:       (id)       => API.get(`/menu/item/${id}`),
  getCategories: ()         => API.get('/menu/categories'),
  createItem:    (data)     => API.post('/menu-items', data),
  updateItem:    (id, data) => API.put(`/menu-items/${id}`, data),
  deleteItem:    (id)       => API.delete(`/menu-items/${id}`),
}

// ── CART ──────────────────────────────────────────────────────────────────────
export const cartAPI = {
  getCart:        ()         => API.get('/cart'),
  addToCart:      (data)     => API.post('/cart/add', data),
  updateCartItem: (id, data) => API.put(`/cart/update/${id}`, data),
  removeFromCart: (id)       => API.delete(`/cart/remove/${id}`),
  clearCart:      ()         => API.delete('/cart/clear'),
}

// ── ORDERS ────────────────────────────────────────────────────────────────────
export const orderAPI = {
  createOrder: (data) => API.post('/orders/create', data),
  getMyOrders: ()     => API.get('/orders/my'),
  getOrder:    (id)   => API.get(`/orders/${id}`),
}

export const ordersAPI = {
  createOrder: (data) => API.post('/orders/create', data),
  getMyOrders: ()     => API.get('/orders/my'),
  getOrder:    (id)   => API.get(`/orders/${id}`),
}

// ── RESERVATIONS ──────────────────────────────────────────────────────────────
export const reservationAPI = {
  create:            (data)     => API.post('/reservations/create', data),
  getAll:            (params)   => API.get('/reservations', { params }),
  get:               (id)       => API.get(`/reservations/${id}`),
  update:            (id, data) => API.put(`/reservations/${id}`, data),
  cancel:            (id)       => API.put(`/reservations/${id}/cancel`),
  getMyReservations: ()         => API.get('/reservations/my'),
}

export const reservationsAPI = {
  create:            (data)     => API.post('/reservations/create', data),
  getAll:            (params)   => API.get('/reservations', { params }),
  get:               (id)       => API.get(`/reservations/${id}`),
  update:            (id, data) => API.put(`/reservations/${id}`, data),
  cancel:            (id)       => API.put(`/reservations/${id}/cancel`),
  getMyReservations: ()         => API.get('/reservations/my'),
}

// ── REVIEWS ───────────────────────────────────────────────────────────────────
export const reviewAPI = {
  getAll:  (params)   => API.get('/reviews', { params }),
  create:  (data)     => API.post('/reviews', data),
  update:  (id, data) => API.put(`/reviews/${id}`, data),
  delete:  (id)       => API.delete(`/reviews/${id}`),
}

// ── EMPLOYEES ─────────────────────────────────────────────────────────────────
export const employeeAPI = {
  getAll:  (params)   => API.get('/employees', { params }),
  get:     (id)       => API.get(`/employees/${id}`),
  create:  (data)     => API.post('/employees', data),
  update:  (id, data) => API.put(`/employees/${id}`, data),
  delete:  (id)       => API.delete(`/employees/${id}`),
}

// ── TABLES ────────────────────────────────────────────────────────────────────
export const tableAPI = {
  getAll:   ()         => API.get('/tables'),
  get:      (id)       => API.get(`/tables/${id}`),
  create:   (data)     => API.post('/tables', data),
  update:   (id, data) => API.put(`/tables/${id}`, data),
  delete:   (id)       => API.delete(`/tables/${id}`),
  getZones: ()         => API.get('/zones'),
}

// ── INVENTORY ─────────────────────────────────────────────────────────────────
export const inventoryAPI = {
  getIngredients: (params) => API.get('/ingredients', { params }),
  getLowStock:    ()       => API.get('/ingredients/low-stock'),
}

// ── ANALYTICS ─────────────────────────────────────────────────────────────────
export const analyticsAPI = {
  getDashboard:    ()       => API.get('/analytics/dashboard'),
  getOrderStats:   (params) => API.get('/analytics/orders', { params }),
  getRevenueStats: (params) => API.get('/analytics/revenue', { params }),
}

// ── VIP ───────────────────────────────────────────────────────────────────────
export const vipAPI = {
  getVIPClients: ()       => API.get('/vip-clients'),
  toggleVIP:     (userId) => API.put(`/users/${userId}/toggle-vip`),
}

// ── PAYMENTS ──────────────────────────────────────────────────────────────────
export const paymentAPI = {
  getQueue:        ()              => API.get('/payments/queue'),
  confirmPayment:  (orderId, data) => API.post(`/payments/${orderId}/confirm`, data),
  generateReceipt: (orderId)       => API.get(`/payments/${orderId}/receipt`),
  getDailyReport:  ()              => API.get('/payments/daily-report'),
}

// ── FAVORITES ─────────────────────────────────────────────────────────────────
export const favoriteAPI = {
  getAll: ()           => API.get('/favorites'),
  add:    (menuItemId) => API.post('/favorites', { menu_item_id: menuItemId }),
  remove: (menuItemId) => API.delete(`/favorites/${menuItemId}`),
}

// ── USERS ─────────────────────────────────────────────────────────────────────
export const usersAPI = {
  getAll:        (params)   => API.get('/users', { params }),
  get:           (id)       => API.get(`/users/${id}`),
  create:        (data)     => API.post('/users', data),
  update:        (id, data) => API.put(`/users/${id}`, data),
  delete:        (id)       => API.delete(`/users/${id}`),
  toggleVIP:     (id)       => API.put(`/users/${id}/toggle-vip`),
  getProfile:    ()         => API.get('/users/profile'),
  updateProfile: (data)     => API.put('/users/profile', data),
}

// ── ADMIN ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getDashboard:            ()           => API.get('/admin/dashboard'),
  getRevenueAnalytics:     ()           => API.get('/admin/revenue-analytics'),
  getOrdersByStatus:       ()           => API.get('/admin/orders-by-status'),
  getStats:                ()           => API.get('/admin/stats'),
  getOrders:               (params)     => API.get('/admin/orders', { params }),
  getAllOrders:             (params)     => API.get('/orders', { params }),
  getRecentOrders:         ()           => API.get('/orders?limit=5&sort=-created_at'),
  getReservations:         (params)     => API.get('/admin/reservations', { params }),
  getPendingReservations:  ()           => API.get('/admin/reservations/pending'),
  approveReservation:      (id)         => API.put(`/admin/reservations/${id}/approve`),
  rejectReservation:       (id)         => API.put(`/admin/reservations/${id}/reject`),
  getAllReservations:       (params)     => API.get('/reservations', { params }),
  getUsers:                (params)     => API.get('/admin/users', { params }),
  getEmployees:            (params)     => API.get('/admin/employees', { params }),
  createEmployee:          (data)       => API.post('/admin/employees/create', data),
  updateShift:             (id, data)   => API.put(`/admin/employees/${id}/shift`, data),
  getMenuItems:            (params)     => API.get('/admin/menu-items', { params }),
  updateOrderStatus:       (id, status) => API.put(`/orders/${id}/status`, { status }),
  updateReservationStatus: (id, status) => API.put(`/reservations/${id}/status`, { status }),
  getSuppliers:            ()           => API.get('/admin/suppliers'),
  createSupplier:          (data)       => API.post('/admin/suppliers/create', data),
  getIngredients:          ()           => API.get('/admin/ingredients'),
  updateIngredient:        (id, data)   => API.put(`/admin/ingredients/${id}`, data),
  getRecipes:              ()           => API.get('/admin/recipes'),
  getPendingReviews:       ()           => API.get('/admin/reviews/pending'),
  approveReview:           (id)         => API.put(`/admin/reviews/${id}/approve`),
  rejectReview:            (id)         => API.put(`/admin/reviews/${id}/reject`),
  blockClient:             (id)         => API.put(`/admin/clients/${id}/block`),
  unblockClient:           (id)         => API.put(`/admin/clients/${id}/unblock`),
  promoteVip:              (id)         => API.put(`/admin/clients/${id}/promote-vip`),
  getAttendance:           ()           => API.get('/admin/attendance'),
  getActivityLogs:         ()           => API.get('/admin/activity-logs'),
}

// ── CHEF ──────────────────────────────────────────────────────────────────────
export const chefAPI = {
  getOrders:     ()    => API.get('/chef/orders'),
  getRecipe:     (id)  => API.get(`/chef/recipe/${id}`),
  getLowStock:   ()    => API.get('/chef/low-stock'),
  getWorkload:   ()    => API.get('/chef/workload'),
  getSchedule:   ()    => API.get('/chef/schedule'),
  markPreparing: (id)  => API.put(`/orders/${id}/preparing`),
  markReady:     (id)  => API.put(`/orders/${id}/ready`),
}

// ── WAITER ────────────────────────────────────────────────────────────────────
export const waiterAPI = {
  getReadyOrders:    ()                  => API.get('/waiter/ready-orders'),
  getAssignedTables: ()                  => API.get('/waiter/assigned-tables'),
  getTableInfo:      (tableId)           => API.get(`/waiter/table/${tableId}`),
  updateTableStatus: (tableId, status)   => API.put(`/waiter/table/${tableId}/status/${status}`),
  transferTable:     (tableId, waiterId) => API.put(`/waiter/table/${tableId}/transfer/${waiterId}`),
  getSchedule:       ()                  => API.get('/waiter/schedule'),
  markServed:        (orderId)           => API.put(`/orders/${orderId}/served`),
}

// ── CASHIER ───────────────────────────────────────────────────────────────────
export const cashierAPI = {
  getPaymentQueue: ()               => API.get('/cashier/payment-queue'),
  processPayment:  (orderId, method) => API.post(`/cashier/payment/${orderId}/${method}`),
  refund:          (paymentId)      => API.put(`/cashier/refund/${paymentId}`),
  getDailyRevenue: ()               => API.get('/cashier/daily-revenue'),
  closeShift:      ()               => API.post('/cashier/close-shift'),
}

export default API