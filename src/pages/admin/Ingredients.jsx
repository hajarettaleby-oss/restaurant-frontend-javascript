import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

export default function Ingredients() {
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [editModal, setEditModal]     = useState(null);
  const [form, setForm]               = useState({ quantity: "", low_stock_threshold: "", unit: "" });
  const [error, setError]             = useState("");
  const [search, setSearch]           = useState("");

  const headers = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

  const load = () => {
    setLoading(true);
    axios.get(`${API}/admin/ingredients`, { headers: headers() })
      .then((r) => setIngredients(r.data?.ingredients || r.data || []))
      .catch(() => setError("Failed to load ingredients"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleEdit = (ing) => {
    setEditModal(ing);
    setForm({ quantity: ing.quantity, low_stock_threshold: ing.low_stock_threshold || "", unit: ing.unit || "" });
    setError("");
  };

  const handleUpdate = () => {
    axios.put(`${API}/admin/ingredients/${editModal.id}`, form, { headers: headers() })
      .then(() => { setEditModal(null); load(); })
      .catch(() => setError("Failed to update ingredient"));
  };

  const isLow = (i) => i.low_stock_threshold && Number(i.quantity) <= Number(i.low_stock_threshold);

  const filtered = ingredients.filter((i) => i.name?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-luxury-gold">Ingredients</h1>
        <span className="text-xs px-3 py-1.5 rounded-lg border bg-amber-500/10 text-amber-400 border-amber-500/30">
          ⚠ {ingredients.filter(isLow).length} low stock
        </span>
      </div>

      <input type="text" placeholder="Search ingredient..." value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-sm bg-luxury-black/50 border border-luxury-gray-700 rounded-lg px-3 py-2 text-sm text-luxury-white placeholder:text-luxury-gray-500 focus:outline-none focus:border-luxury-gold"
      />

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
                {["Ingredient", "Quantity", "Min Stock", "Unit", "Status", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium text-luxury-gray-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-luxury-gray-800">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-luxury-gray-500 py-12">No ingredients found</td></tr>
              ) : filtered.map((i) => (
                <tr key={i.id} className="hover:bg-luxury-black/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-luxury-white">{i.name}</td>
                  <td className={`px-4 py-3 font-semibold ${isLow(i) ? "text-red-400" : "text-luxury-white"}`}>{i.quantity}</td>
                  <td className="px-4 py-3 text-luxury-gray-400">{i.low_stock_threshold || "—"}</td>
                  <td className="px-4 py-3 text-luxury-gray-400">{i.unit || "—"}</td>
                  <td className="px-4 py-3">
                    {isLow(i)
                      ? <span className="bg-red-500/20 text-red-400 text-xs px-2 py-1 rounded-full border border-red-500/30">Low Stock</span>
                      : <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded-full border border-green-500/30">OK</span>
                    }
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleEdit(i)}
                      className="text-luxury-gold hover:text-yellow-300 text-xs border border-luxury-gold/30 px-2 py-1 rounded-lg hover:bg-luxury-gold/10 transition">
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-luxury-gray-900 border border-luxury-gray-700 rounded-2xl shadow-xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-semibold text-luxury-white">Edit: {editModal.name}</h2>
              <button onClick={() => setEditModal(null)} className="text-luxury-gray-400 hover:text-luxury-white text-xl">✕</button>
            </div>
            {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
            {[
              { label: "Current Quantity", key: "quantity", type: "number" },
              { label: "Min Stock (low_stock_threshold)", key: "low_stock_threshold", type: "number" },
              { label: "Unit (kg, L...)", key: "unit", type: "text" },
            ].map(({ label, key, type }) => (
              <div key={key} className="mb-4">
                <label className="block text-sm text-luxury-gray-400 mb-1">{label}</label>
                <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="w-full bg-luxury-black/50 border border-luxury-gray-700 rounded-lg px-3 py-2 text-sm text-luxury-white focus:outline-none focus:border-luxury-gold"
                />
              </div>
            ))}
            <div className="flex gap-3 justify-end mt-2">
              <button onClick={() => setEditModal(null)}
                className="px-4 py-2 text-sm border border-luxury-gray-700 text-luxury-gray-300 rounded-lg hover:border-luxury-gray-500">
                Cancel
              </button>
              <button onClick={handleUpdate}
                className="px-4 py-2 text-sm bg-luxury-gold text-luxury-black rounded-lg hover:bg-yellow-400 font-medium">
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}