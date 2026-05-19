import { useState, useEffect } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

export default function Recipes() {
  const [recipes, setRecipes]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);
  const [error, setError]       = useState("");
  const [search, setSearch]     = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios.get(`${API}/admin/recipes`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => setRecipes(r.data?.recipes || r.data || []))
      .catch(() => setError("Failed to load recipes"))
      .finally(() => setLoading(false));
  }, []);

  const filtered = recipes.filter((r) =>
    (r.name || r.menu_item?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-luxury-gold">Recipes</h1>
        <span className="text-sm text-luxury-gray-400">{recipes.length} recipes</span>
      </div>

      <input type="text" placeholder="Search recipe..." value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-sm bg-luxury-black/50 border border-luxury-gray-700 rounded-lg px-3 py-2 text-sm text-luxury-white placeholder:text-luxury-gray-500 focus:outline-none focus:border-luxury-gold"
      />

      {error && <div className="bg-red-500/10 text-red-400 border border-red-500/30 rounded-lg p-3 text-sm">{error}</div>}

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-luxury-gold"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recipe List */}
          <div className="space-y-2">
            {filtered.length === 0 ? (
              <div className="text-center text-luxury-gray-500 py-12">No recipes found</div>
            ) : filtered.map((r) => {
              const name = r.name || r.menu_item?.name || "—";
              const count = r.ingredients?.length || 0;
              const isSelected = selected?.id === r.id;
              return (
                <button key={r.id} onClick={() => setSelected(isSelected ? null : r)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition flex justify-between items-center ${
                    isSelected ? "border-luxury-gold bg-luxury-gold/10" : "border-luxury-gray-700 hover:border-luxury-gray-500"
                  }`}>
                  <div>
                    <p className={`font-medium ${isSelected ? "text-luxury-gold" : "text-luxury-white"}`}>{name}</p>
                    <p className="text-xs text-luxury-gray-500 mt-0.5">{count} ingredients</p>
                  </div>
                  <span className="text-luxury-gray-500 text-lg">{isSelected ? "▲" : "▼"}</span>
                </button>
              );
            })}
          </div>

          {/* Recipe Detail */}
          {selected && (
            <div className="glass-card rounded-xl overflow-hidden h-fit">
              <div className="px-4 py-3 border-b border-luxury-gray-800 bg-luxury-black/30">
                <h2 className="font-semibold text-luxury-gold">{selected.name || selected.menu_item?.name}</h2>
                <p className="text-xs text-luxury-gray-500 mt-0.5">Ingredients list</p>
              </div>
              <table className="w-full text-sm">
                <thead className="border-b border-luxury-gray-800">
                  <tr>
                    {["Ingredient", "Quantity", "Unit"].map((h) => (
                      <th key={h} className="text-left px-4 py-2 text-xs font-medium text-luxury-gray-400 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-luxury-gray-800">
                  {(selected.ingredients || []).length === 0 ? (
                    <tr><td colSpan={3} className="text-center text-luxury-gray-500 py-8 text-sm">No ingredients recorded</td></tr>
                  ) : (selected.ingredients || []).map((ing, i) => (
                    <tr key={i} className="hover:bg-luxury-black/20">
                      <td className="px-4 py-2.5 text-luxury-white">{ing.name}</td>
                      <td className="px-4 py-2.5 text-luxury-gray-400">{ing.pivot?.quantity_needed || ing.pivot?.quantity || ing.quantity || "—"}</td>
                      <td className="px-4 py-2.5 text-luxury-gray-400">{ing.pivot?.unit || ing.unit || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}