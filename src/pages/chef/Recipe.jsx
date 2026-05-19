import { useState, useEffect } from 'react'
import { BookOpen, Search } from 'lucide-react'
import { chefAPI, menuAPI } from '../../services/api'

export default function ChefRecipe() {
  const [menuItems, setMenuItems] = useState([])
  const [recipe, setRecipe]       = useState(null)
  const [selected, setSelected]   = useState(null)
  const [loading, setLoading]     = useState(true)
  const [recipeLoading, setRecipeLoading] = useState(false)
  const [error, setError]         = useState('')
  const [search, setSearch]       = useState('')

  useEffect(() => {
    menuAPI.getItems()
      .then((r) => setMenuItems(r.data?.items || r.data?.data || r.data || []))
      .catch(() => setError('Failed to load menu items'))
      .finally(() => setLoading(false))
  }, [])

  const handleSelect = (item) => {
    setSelected(item)
    setRecipe(null)
    setError('')
    setRecipeLoading(true)
    chefAPI.getRecipe(item.id)
      .then((r) => setRecipe(r.data?.recipe || r.data))
      .catch(() => setError('No recipe found for this item'))
      .finally(() => setRecipeLoading(false))
  }

  const filtered = menuItems.filter((i) =>
    (i.name || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-luxury-gold flex items-center gap-2">
          <BookOpen className="w-8 h-8" />
          Recipes
        </h1>
        <p className="text-luxury-gray-400 mt-1">Select a menu item to view its recipe</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Menu Items List */}
        <div className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-luxury-gray-500" />
            <input
              type="text"
              placeholder="Search menu items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-luxury-gray-800 border border-luxury-gray-600 rounded-lg pl-9 pr-3 py-2 text-luxury-white text-sm focus:outline-none focus:border-luxury-gold"
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-luxury-gold"></div>
            </div>
          ) : filtered.length === 0 ? (
            <p className="text-luxury-gray-500 text-sm text-center py-8">No items found</p>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition flex items-center justify-between ${
                    selected?.id === item.id
                      ? 'border-luxury-gold bg-luxury-gold/10 text-luxury-gold'
                      : 'border-luxury-gray-700 hover:border-luxury-gray-500 text-luxury-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-10 h-10 rounded-lg object-cover"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    )}
                    <div>
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-luxury-gray-500 mt-0.5">
                        {item.category?.name || item.category || ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-luxury-gold text-sm font-medium">{item.price} MAD</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Recipe Detail */}
        <div>
          {recipeLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-luxury-gold"></div>
            </div>
          )}

          {!recipeLoading && !recipe && !selected && (
            <div className="flex flex-col items-center justify-center py-16 text-luxury-gray-600">
              <BookOpen className="w-16 h-16 mb-4 opacity-30" />
              <p className="text-sm">Select a menu item to view its recipe</p>
            </div>
          )}

          {!recipeLoading && recipe && (
            <div className="glass-card p-5 space-y-4">
              <div className="pb-4 border-b border-luxury-gray-700">
                <h2 className="text-lg font-bold text-luxury-gold">
                  {recipe.name || selected?.name}
                </h2>
                {recipe.description && (
                  <p className="text-sm text-luxury-gray-400 mt-1">{recipe.description}</p>
                )}
              </div>

              <h3 className="text-xs font-medium text-luxury-gray-400 uppercase tracking-wider">
                Ingredients
              </h3>

              {(recipe.ingredients || []).length === 0 ? (
                <p className="text-luxury-gray-500 text-sm">No ingredients listed</p>
              ) : (
                <div className="space-y-2">
                  {(recipe.ingredients || []).map((ing, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-2 px-3 rounded-lg bg-luxury-gray-800/50"
                    >
                      <span className="text-luxury-white text-sm">{ing.name}</span>
                      <span className="text-luxury-gold text-sm font-medium">
                        {ing.pivot?.quantity || ing.quantity || '—'}{' '}
                        {ing.pivot?.unit || ing.unit || ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {recipe.instructions && (
                <div className="pt-3 border-t border-luxury-gray-700">
                  <h3 className="text-xs font-medium text-luxury-gray-400 uppercase tracking-wider mb-2">
                    Instructions
                  </h3>
                  <p className="text-luxury-gray-300 text-sm leading-relaxed">
                    {recipe.instructions}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}