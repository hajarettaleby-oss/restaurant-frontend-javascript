import { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Search, Eye, ChevronDown } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

const STATUS_COLORS = {
  pending:   'bg-amber-500/20 text-amber-400 border-amber-500/30',
  preparing: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  ready:     'bg-blue-500/20 text-blue-400 border-blue-500/30',
  served:    'bg-green-500/20 text-green-400 border-green-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const STATUSES = ['pending', 'preparing', 'ready', 'served', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders]               = useState([]);
  const [loading, setLoading]             = useState(true);
  const [filter, setFilter]               = useState('all');
  const [search, setSearch]               = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const headers = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

  useEffect(() => {
    axios.get(`${API}/admin/orders`, { headers: headers() })
  .then((r) => {
  const data = r.data;
  if (Array.isArray(data)) setOrders(data);
  else if (Array.isArray(data?.orders)) setOrders(data.orders);
  else if (typeof data === 'object' && data !== null) {
    const flat = Object.values(data).flat().filter(o => o?.id);
    setOrders(flat);
  } else setOrders([]);
})
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter((o) => {
    const matchFilter = filter === 'all' || o.status === filter;
    const matchSearch = search === '' ||
      String(o.id).includes(search) ||
      (o.client?.name || o.client?.email || '—' || o.customer_name || '').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const getColor = (s) => STATUS_COLORS[s] || STATUS_COLORS.pending;

  if (loading) return (
    <div className="flex justify-center py-16">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-luxury-gold"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-luxury-gold">Order Management</h1>
        <p className="text-luxury-gray-400 mt-1">View and manage all customer orders</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-gray-500" />
          <input type="text" placeholder="Search orders..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-luxury-black/50 border border-luxury-gray-700 rounded-lg text-luxury-white placeholder:text-luxury-gray-500 focus:outline-none focus:border-luxury-gold text-sm"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', ...STATUSES].map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition capitalize ${
                filter === s ? 'bg-luxury-gold text-luxury-black' : 'border border-luxury-gray-700 text-luxury-gray-400 hover:border-luxury-gold hover:text-luxury-gold'
              }`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-luxury-black/50 border-b border-luxury-gray-800">
            <tr>
              {["Order ID", "Customer", "Items", "Total", "Status", "Date", ""].map((h, i) => (
                <th key={i} className="text-left px-4 py-3 text-xs font-medium text-luxury-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-luxury-gray-800">
            {filtered.length > 0 ? filtered.map((o) => (
              <tr key={o.id} className="hover:bg-luxury-black/30 transition-colors">
                <td className="px-4 py-3 font-medium text-luxury-white">#{o.id}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-luxury-white">{o.client?.name || o.client?.email || '—' || o.customer_name || '—'}</p>
                  <p className="text-xs text-luxury-gray-500">{o.client?.email || o.customer_email || ''}</p>
                </td>
                <td className="px-4 py-3 text-luxury-gray-400">{o.items?.length || 0 || o.order_items?.length || 0} items</td>
                <td className="px-4 py-3 text-luxury-gold font-medium">{o.total_amount} MAD</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full border capitalize ${getColor(o.status)}`}>{o.status}</span>
                </td>
                <td className="px-4 py-3 text-luxury-gray-400 text-xs">{o.created_at ? new Date(o.created_at).toLocaleDateString() : '—'}</td>
                <td className="px-4 py-3">
                  <button onClick={() => setSelectedOrder(o)}
                    className="p-1.5 text-luxury-gray-400 hover:text-luxury-gold hover:bg-luxury-gold/10 rounded-lg transition">
                    <Eye className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={7} className="text-center py-12">
                  <Package className="w-10 h-10 mx-auto mb-3 text-luxury-gray-700" />
                  <p className="text-luxury-gray-500">No orders found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-luxury-gray-900 border border-luxury-gray-700 rounded-2xl shadow-xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-semibold text-luxury-white">Order #{selectedOrder.id}</h2>
              <button onClick={() => setSelectedOrder(null)} className="text-luxury-gray-400 hover:text-luxury-white text-xl">✕</button>
            </div>
            <div className="flex justify-between mb-4">
              <div>
                <p className="font-medium text-luxury-white">{selectedOrder.client?.name || selectedOrder.customer_name || '—'}</p>
                <p className="text-sm text-luxury-gray-400">{selectedOrder.client?.email || ''}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full border capitalize h-fit ${getColor(selectedOrder.status)}`}>{selectedOrder.status}</span>
            </div>
            <div className="glass-card rounded-lg p-4 space-y-2 mb-4">
              {(selectedOrder.items || selectedOrder.order_items || []).map((item, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-luxury-gray-300">{item.quantity}x {item.menu_item?.name || item.name || '—'}</span>
                  <span className="text-luxury-white">{item.subtotal || (item.price * item.quantity)} MAD</span>
                </div>
              ))}
              <div className="border-t border-luxury-gray-700 pt-2 flex justify-between">
                <span className="font-medium text-luxury-white">Total</span>
                <span className="font-bold text-luxury-gold">{selectedOrder.total_amount} MAD</span>
              </div>
            </div>
            <button onClick={() => setSelectedOrder(null)}
              className="w-full px-4 py-2 border border-luxury-gray-700 text-luxury-gray-300 rounded-lg hover:border-luxury-gold hover:text-luxury-gold transition text-sm">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}