import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

const ACTION_COLORS = {
  created:  "bg-green-500/20 text-green-400 border-green-500/30",
  updated:  "bg-blue-500/20 text-blue-400 border-blue-500/30",
  deleted:  "bg-red-500/20 text-red-400 border-red-500/30",
  approved: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  rejected: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  login:    "bg-purple-500/20 text-purple-400 border-purple-500/30",
  logout:   "bg-luxury-gray-700 text-luxury-gray-400 border-luxury-gray-600",
};

function getActionStyle(action = "") {
  const lower = action.toLowerCase();
  for (const key of Object.keys(ACTION_COLORS))
    if (lower.includes(key)) return ACTION_COLORS[key];
  return "bg-luxury-gray-700 text-luxury-gray-400 border-luxury-gray-600";
}

const PER_PAGE = 20;

export default function ActivityLogs() {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [search, setSearch]   = useState("");
  const [page, setPage]       = useState(1);

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios.get(`${API}/admin/activity-logs`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => setLogs(r.data?.logs || r.data || []))
      .catch(() => setError("Failed to load activity logs"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter((l) => {
    const name   = (l.user?.name || l.causer?.name || "").toLowerCase();
    const action = (l.action || l.description || "").toLowerCase();
    const q      = search.toLowerCase();
    return name.includes(q) || action.includes(q);
  });

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const formatDate = (d) => {
    if (!d) return "—";
    try { return new Date(d).toLocaleString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); }
    catch { return d; }
  };

  const formatProps = (props) => {
    if (!props) return "—";
    if (typeof props === "string") return props.slice(0, 80);
    try { const s = JSON.stringify(props); return s.length > 80 ? s.slice(0, 80) + "..." : s; }
    catch { return "—"; }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-luxury-gold">Activity Logs</h1>
        <span className="text-sm text-luxury-gray-400">{filtered.length} activities</span>
      </div>

      <input type="text" placeholder="Search by name or action..."
        value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="w-full max-w-sm bg-luxury-black/50 border border-luxury-gray-700 rounded-lg px-3 py-2 text-sm text-luxury-white placeholder:text-luxury-gray-500 focus:outline-none focus:border-luxury-gold"
      />

      {error && <div className="bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg p-3 text-sm">{error}</div>}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-luxury-gold"></div>
        </div>
      ) : (
        <>
          <div className="glass-card rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-luxury-black/50 border-b border-luxury-gray-800">
                <tr>
                  {["User", "Action", "Details", "Date"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-luxury-gray-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-luxury-gray-800">
                {paginated.length === 0 ? (
                  <tr><td colSpan={4} className="text-center text-luxury-gray-500 py-12">No activity logs found</td></tr>
                ) : paginated.map((l, i) => {
                  const action = l.action || l.description || "—";
                  return (
                    <tr key={i} className="hover:bg-luxury-black/30 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-luxury-white">{l.user?.name || l.causer?.name || "System"}</p>
                        <p className="text-xs text-luxury-gray-500">{l.user?.role || l.causer?.role || ""}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full border ${getActionStyle(action)}`}>{action}</span>
                      </td>
                      <td className="px-4 py-3 text-luxury-gray-400 text-xs max-w-xs truncate">
                        {formatProps(l.properties || l.details)}
                      </td>
                      <td className="px-4 py-3 text-luxury-gray-400 text-xs whitespace-nowrap">
                        {formatDate(l.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 text-sm border border-luxury-gray-700 rounded-lg text-luxury-gray-300 hover:border-luxury-gold hover:text-luxury-gold disabled:opacity-40 transition">
                Previous
              </button>
              <span className="text-sm text-luxury-gray-400">{page} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1.5 text-sm border border-luxury-gray-700 rounded-lg text-luxury-gray-300 hover:border-luxury-gold hover:text-luxury-gold disabled:opacity-40 transition">
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}