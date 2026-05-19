import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

const ROLE_STYLES = {
  chef:    "bg-orange-500/20 text-orange-400 border-orange-500/30",
  waiter:  "bg-blue-500/20 text-blue-400 border-blue-500/30",
  cashier: "bg-green-500/20 text-green-400 border-green-500/30",
  admin:   "bg-purple-500/20 text-purple-400 border-purple-500/30",
};

export default function Attendance() {
  const [logs, setLogs]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterDate, setFilterDate] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios.get(`${API}/admin/attendance`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => setLogs(r.data?.attendance || r.data || []))
      .catch(() => setError("Failed to load attendance logs"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter((l) => {
    const role = l.user?.role || l.role || "";
    const date = l.date || l.created_at?.slice(0, 10) || "";
    return (filterRole === "all" || role === filterRole) && (filterDate === "" || date === filterDate);
  });

  const calcDuration = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return "—";
    const [h1, m1] = checkIn.split(":").map(Number);
    const [h2, m2] = checkOut.split(":").map(Number);
    const mins = (h2 * 60 + m2) - (h1 * 60 + m1);
    if (mins <= 0) return "—";
    return `${Math.floor(mins / 60)}h ${mins % 60}m`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-luxury-gold">Attendance</h1>
        <span className="text-sm text-luxury-gray-400">{filtered.length} records</span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}
          className="bg-luxury-black/50 border border-luxury-gray-700 rounded-lg px-3 py-2 text-sm text-luxury-white focus:outline-none focus:border-luxury-gold">
          <option value="all">All roles</option>
          <option value="chef">Chef</option>
          <option value="waiter">Waiter</option>
          <option value="cashier">Cashier</option>
          <option value="admin">Admin</option>
        </select>

        <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)}
          className="bg-luxury-black/50 border border-luxury-gray-700 rounded-lg px-3 py-2 text-sm text-luxury-white focus:outline-none focus:border-luxury-gold"
        />

        {(filterRole !== "all" || filterDate) && (
          <button onClick={() => { setFilterRole("all"); setFilterDate(""); }}
            className="text-sm text-luxury-gray-400 hover:text-luxury-gold px-3 py-2 transition">
            Clear ✕
          </button>
        )}
      </div>

      {error && <div className="bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg p-3 text-sm">{error}</div>}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-luxury-gold"></div>
        </div>
      ) : (
        <div className="glass-card rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-luxury-black/50 border-b border-luxury-gray-800">
              <tr>
                {["Employee", "Role", "Date", "Check In", "Check Out", "Duration"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-luxury-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-luxury-gray-800">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-luxury-gray-500 py-12">No records found</td></tr>
              ) : filtered.map((l, i) => {
                const role = l.user?.role || l.role || "";
                const roleStyle = ROLE_STYLES[role] || "bg-luxury-gray-700 text-luxury-gray-400 border-luxury-gray-600";
                return (
                  <tr key={i} className="hover:bg-luxury-black/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-luxury-white">{l.user?.name || l.employee?.name || "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full border ${roleStyle}`}>{role || "—"}</span>
                    </td>
                    <td className="px-4 py-3 text-luxury-gray-400">{l.date || l.created_at?.slice(0, 10) || "—"}</td>
                    <td className="px-4 py-3 text-luxury-gray-300">{l.check_in || "—"}</td>
                    <td className="px-4 py-3 text-luxury-gray-300">{l.check_out || "—"}</td>
                    <td className="px-4 py-3 text-luxury-gray-400">{calcDuration(l.check_in, l.check_out)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}