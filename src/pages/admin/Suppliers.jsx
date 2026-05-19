import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm]           = useState({ name: "", email: "", phone: "", address: "" });
  const [error, setError]         = useState("");

  const headers = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

  const load = () => {
    setLoading(true);
    axios.get(`${API}/admin/suppliers`, { headers: headers() })
      .then((r) => setSuppliers(r.data?.suppliers || r.data || []))
      .catch(() => setError("Failed to load suppliers"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = () => {
    if (!form.name) return setError("Name is required");
    axios.post(`${API}/admin/suppliers/create`, form, { headers: headers() })
      .then(() => { setShowModal(false); setForm({ name: "", email: "", phone: "", address: "" }); setError(""); load(); })
      .catch(() => setError("Failed to create supplier"));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-luxury-gold">Suppliers</h1>
        <button onClick={() => setShowModal(true)}
          className="bg-luxury-gold text-luxury-black px-4 py-2 rounded-lg hover:bg-yellow-400 transition font-medium text-sm">
          + Add Supplier
        </button>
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
                {["Name", "Email", "Phone", "Address"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-luxury-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-luxury-gray-800">
              {suppliers.length === 0 ? (
                <tr><td colSpan={4} className="text-center text-luxury-gray-500 py-12">No suppliers found</td></tr>
              ) : suppliers.map((s) => (
                <tr key={s.id} className="hover:bg-luxury-black/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-luxury-white">{s.name}</td>
                  <td className="px-4 py-3 text-luxury-gray-400">{s.email || "—"}</td>
                  <td className="px-4 py-3 text-luxury-gray-400">{s.phone || "—"}</td>
                  <td className="px-4 py-3 text-luxury-gray-400">{s.address || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-luxury-gray-900 border border-luxury-gray-700 rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-semibold text-luxury-white">Add New Supplier</h2>
              <button onClick={() => { setShowModal(false); setError(""); }} className="text-luxury-gray-400 hover:text-luxury-white text-xl">✕</button>
            </div>
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            {[
              { label: "Name *", key: "name", type: "text" },
              { label: "Email", key: "email", type: "email" },
              { label: "Phone", key: "phone", type: "tel" },
              { label: "Address", key: "address", type: "text" },
            ].map(({ label, key, type }) => (
              <div key={key} className="mb-4">
                <label className="block text-sm text-luxury-gray-400 mb-1">{label}</label>
                <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full bg-luxury-black/50 border border-luxury-gray-700 rounded-lg px-3 py-2 text-sm text-luxury-white focus:outline-none focus:border-luxury-gold"
                />
              </div>
            ))}
            <div className="flex gap-3 justify-end mt-2">
              <button onClick={() => { setShowModal(false); setError(""); }}
                className="px-4 py-2 text-sm border border-luxury-gray-700 text-luxury-gray-300 rounded-lg hover:border-luxury-gray-500">
                Cancel
              </button>
              <button onClick={handleCreate}
                className="px-4 py-2 text-sm bg-luxury-gold text-luxury-black rounded-lg hover:bg-yellow-400 font-medium">
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}