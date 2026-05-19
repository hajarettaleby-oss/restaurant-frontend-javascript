import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  DollarSign, ShoppingBag, Users, Calendar,
  TrendingUp, ArrowUpRight, ChefHat, Package, Clock
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

export default function AdminDashboard() {
  const [stats, setStats]               = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading]           = useState(true);

  const headers = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/admin/dashboard`,  { headers: headers() }),
      axios.get(`${API}/admin/orders`,     { headers: headers() }),
    ])
      .then(([statsRes, ordersRes]) => {
        setStats(statsRes.data);
        const data = ordersRes.data;
        const orders = Array.isArray(data) ? data
          : Array.isArray(data?.orders) ? data.orders
          : typeof data === 'object' ? Object.values(data).flat().filter(o => o?.id)
          : [];
        setRecentOrders(orders.slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const STATUS_COLORS = {
    pending:   'bg-amber-500/20 text-amber-400',
    preparing: 'bg-purple-500/20 text-purple-400',
    ready:     'bg-blue-500/20 text-blue-400',
    served:    'bg-green-500/20 text-green-400',
    cancelled: 'bg-red-500/20 text-red-400',
  };

  const statCards = [
    { title: 'Total Revenue',    value: stats?.total_revenue     || 0, suffix: ' MAD', icon: DollarSign, color: 'text-green-400',  bg: 'bg-green-500/20'  },
    { title: 'Total Orders',     value: stats?.total_orders      || 0, suffix: '',      icon: ShoppingBag,color: 'text-blue-400',   bg: 'bg-blue-500/20'   },
    { title: 'Total Clients',    value: stats?.total_clients     || 0, suffix: '',      icon: Users,      color: 'text-purple-400', bg: 'bg-purple-500/20' },
    { title: 'Reservations',     value: stats?.pending_reservations || 0, suffix: ' pending', icon: Calendar, color: 'text-amber-400', bg: 'bg-amber-500/20' },
  ];

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-luxury-gold"></div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-serif font-bold text-luxury-gold">Dashboard Overview</h1>
        <p className="text-luxury-gray-400">Welcome back! Here is what is happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((s) => (
          <div key={s.title} className="glass-card border border-luxury-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${s.bg}`}>
                <s.icon className={`w-6 h-6 ${s.color}`} />
              </div>
              <ArrowUpRight className="w-4 h-4 text-green-400" />
            </div>
            <h3 className="text-sm text-luxury-gray-400 mb-1">{s.title}</h3>
            <p className="text-2xl font-bold text-luxury-white">
              {typeof s.value === 'number' ? s.value.toLocaleString() : s.value}{s.suffix}
            </p>
          </div>
        ))}
      </div>

      {/* Status breakdown */}
      {stats && (
        <div className="glass-card rounded-xl p-5">
          <h2 className="text-sm font-medium text-luxury-gray-400 uppercase tracking-wider mb-4">Orders by Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Pending',   value: stats.pending_orders,   color: 'text-amber-400'  },
              { label: 'Preparing', value: stats.preparing_orders, color: 'text-purple-400' },
              { label: 'Ready',     value: stats.ready_orders,     color: 'text-blue-400'   },
              { label: 'Served',    value: stats.served_orders,    color: 'text-green-400'  },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <p className={`text-3xl font-bold ${item.color}`}>{item.value ?? 0}</p>
                <p className="text-xs text-luxury-gray-500 mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { to: '/admin/orders',       icon: Package,  label: 'Manage Orders',  sub: 'View all orders'    },
          { to: '/admin/employees',    icon: Users,    label: 'Employees',      sub: 'Manage staff'       },
          { to: '/admin/reservations', icon: Calendar, label: 'Reservations',   sub: 'Manage bookings'    },
          { to: '/admin/inventory',    icon: ChefHat,  label: 'Inventory',      sub: 'Stock management'   },
        ].map((a) => (
          <Link key={a.to} to={a.to}
            className="flex items-center gap-3 p-4 glass-card border border-luxury-gray-800 rounded-xl hover:border-luxury-gold/50 transition-all">
            <div className="p-2 bg-luxury-gold/10 rounded-lg">
              <a.icon className="w-5 h-5 text-luxury-gold" />
            </div>
            <div>
              <p className="font-medium text-luxury-white text-sm">{a.label}</p>
              <p className="text-xs text-luxury-gray-500">{a.sub}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="glass-card border border-luxury-gray-800 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-luxury-gray-800 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-luxury-white">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-luxury-gold hover:underline">View All</Link>
          </div>
          <div className="divide-y divide-luxury-gray-800">
            {recentOrders.length > 0 ? recentOrders.map((order) => (
              <div key={order.id} className="p-4 hover:bg-luxury-black/30 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-luxury-white">Order #{order.id}</span>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${STATUS_COLORS[order.status] || STATUS_COLORS.pending}`}>
                    {order.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-luxury-gray-400">{order.client?.name || '—'}</span>
                  <span className="font-medium text-luxury-gold">{order.total_amount} MAD</span>
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-luxury-gray-500">
                <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No recent orders</p>
              </div>
            )}
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="glass-card border border-luxury-gray-800 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-luxury-gray-800">
            <h2 className="text-lg font-semibold text-luxury-white">Recent Activity</h2>
          </div>
          <div className="p-5 space-y-5">
            {[
              { icon: ShoppingBag, text: 'New order received',                color: 'bg-blue-500'    },
              { icon: Users,       text: 'New customer registered',           color: 'bg-green-500'   },
              { icon: Calendar,    text: 'Reservation confirmed for Table 5', color: 'bg-purple-500'  },
              { icon: Clock,       text: 'Order marked as served',            color: 'bg-amber-500'   },
              { icon: TrendingUp,  text: 'Daily revenue updated',             color: 'bg-emerald-500' },
            ].map((a, i) => (
              <div key={i} className="flex items-start gap-4">
                <div className={`p-2 rounded-full ${a.color} text-white shrink-0`}>
                  <a.icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-luxury-white text-sm">{a.text}</p>
                  <p className="text-xs text-luxury-gray-500 mt-0.5">just now</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}