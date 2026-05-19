import { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Search, Clock, Users, Eye } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

const STATUS_COLORS = {
  pending:   'bg-amber-500/20 text-amber-400 border-amber-500/30',
  approved:  'bg-green-500/20 text-green-400 border-green-500/30',
  rejected:  'bg-red-500/20 text-red-400 border-red-500/30',
  cancelled: 'bg-luxury-gray-700 text-luxury-gray-400 border-luxury-gray-600',
};

const STATUSES = ['pending', 'approved', 'rejected', 'cancelled'];

export default function AdminReservations() {
  const [reservations, setReservations]           = useState([]);
  const [loading, setLoading]                     = useState(true);
  const [filter, setFilter]                       = useState('all');
  const [search, setSearch]                       = useState('');
  const [selectedDate, setSelectedDate]           = useState('');
  const [selectedReservation, setSelectedReservation] = useState(null);

  const headers = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

  useEffect(() => {
    axios.get(`${API}/admin/reservations/pending`, { headers: headers() })
      .then((r) => setReservations(r.data?.reservations || r.data || []))
      .catch(() => setReservations([]))
      .finally(() => setLoading(false));
  }, []);

  const handleStatus = (id, status) => {
    const endpoint = status === 'approved' ? 'approve' : 'reject';
    axios.put(`${API}/admin/reservations/${id}/${endpoint}`, {}, { headers: headers() })
      .then(() => setReservations((prev) => prev.map((r) => r.id === id ? { ...r, status } : r)))
      .catch(() => {});
  };

  const filtered = reservations.filter((r) => {
    const matchFilter = filter === 'all' || r.status === filter;
    const matchSearch = search === '' ||
      (r.client?.name || r.customer_name || '').toLowerCase().includes(search.toLowerCase()) ||
      String(r.id).includes(search);
    const matchDate = selectedDate === '' || (r.reservation_date || '').startsWith(selectedDate);
    return matchFilter && matchSearch && matchDate;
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
        <h1 className="text-2xl font-bold text-luxury-gold">Reservation Management</h1>
        <p className="text-luxury-gray-400 mt-1">View and manage all table reservations</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-gray-500" />
          <input type="text" placeholder="Search reservations..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-luxury-black/50 border border-luxury-gray-700 rounded-lg text-luxury-white placeholder:text-luxury-gray-500 focus:outline-none focus:border-luxury-gold text-sm"
          />
        </div>
        <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)}
          className="bg-luxury-black/50 border border-luxury-gray-700 rounded-lg px-3 py-2 text-luxury-white text-sm focus:outline-none focus:border-luxury-gold"
        />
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
              {["ID", "Customer", "Date & Time", "Guests", "Status", "Actions"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-xs font-medium text-luxury-gray-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-luxury-gray-800">
            {filtered.length > 0 ? filtered.map((r) => (
              <tr key={r.id} className="hover:bg-luxury-black/30 transition-colors">
                <td className="px-4 py-3 font-medium text-luxury-white">#{r.id}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-luxury-white">{r.client?.name || r.customer_name || '—'}</p>
                  <p className="text-xs text-luxury-gray-500">{r.client?.email || r.customer_email || ''}</p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 text-luxury-gray-300 text-xs">
                    <Calendar className="w-3.5 h-3.5" />
                    {r.reservation_date?.slice(0, 10) || '—'}
                    <Clock className="w-3.5 h-3.5 ml-2" />
                    {r.reservation_time?.slice(0, 5) || '—'}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 text-luxury-gray-300">
                    <Users className="w-3.5 h-3.5" />
                    {r.guests || r.party_size || '—'}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full border capitalize ${getColor(r.status)}`}>{r.status}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {r.status === 'pending' && (
                      <>
                        <button onClick={() => handleStatus(r.id, 'approved')}
                          className="text-xs px-2 py-1 bg-green-500/20 text-green-400 border border-green-500/30 rounded-lg hover:bg-green-500/30 transition">
                          Approve
                        </button>
                        <button onClick={() => handleStatus(r.id, 'rejected')}
                          className="text-xs px-2 py-1 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-500/30 transition">
                          Reject
                        </button>
                      </>
                    )}
                    <button onClick={() => setSelectedReservation(r)}
                      className="p-1.5 text-luxury-gray-400 hover:text-luxury-gold hover:bg-luxury-gold/10 rounded-lg transition">
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={6} className="text-center py-12">
                  <Calendar className="w-10 h-10 mx-auto mb-3 text-luxury-gray-700" />
                  <p className="text-luxury-gray-500">No reservations found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {selectedReservation && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-luxury-gray-900 border border-luxury-gray-700 rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-semibold text-luxury-white">Reservation #{selectedReservation.id}</h2>
              <button onClick={() => setSelectedReservation(null)} className="text-luxury-gray-400 hover:text-luxury-white text-xl">✕</button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-luxury-gray-400">Customer</span><span className="text-luxury-white">{selectedReservation.client?.name || selectedReservation.customer_name || '—'}</span></div>
              <div className="flex justify-between"><span className="text-luxury-gray-400">Date</span><span className="text-luxury-white">{selectedReservation.reservation_date?.slice(0, 10) || '—'}</span></div>
              <div className="flex justify-between"><span className="text-luxury-gray-400">Time</span><span className="text-luxury-white">{selectedReservation.reservation_time?.slice(0, 5) || '—'}</span></div>
              <div className="flex justify-between"><span className="text-luxury-gray-400">Guests</span><span className="text-luxury-white">{selectedReservation.guests || selectedReservation.party_size || '—'}</span></div>
              <div className="flex justify-between"><span className="text-luxury-gray-400">Status</span>
                <span className={`text-xs px-2 py-1 rounded-full border capitalize ${getColor(selectedReservation.status)}`}>{selectedReservation.status}</span>
              </div>
              {selectedReservation.notes && <div><p className="text-luxury-gray-400 mb-1">Notes</p><p className="text-luxury-gray-300 bg-luxury-black/30 p-2 rounded-lg">{selectedReservation.notes}</p></div>}
            </div>
            <button onClick={() => setSelectedReservation(null)}
              className="w-full mt-5 px-4 py-2 border border-luxury-gray-700 text-luxury-gray-300 rounded-lg hover:border-luxury-gold hover:text-luxury-gold transition text-sm">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}