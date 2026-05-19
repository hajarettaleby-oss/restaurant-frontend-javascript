import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Trash2, Star, Clock, ChefHat } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { favoriteAPI } from '../../services/api'
import LoadingSpinner from '../../components/common/LoadingSpinner'

export default function Favorites() {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading]     = useState(true)
  const [removingId, setRemovingId] = useState(null)
  const [error, setError]         = useState('')
  const { addToCart }             = useCart()

  useEffect(() => { fetchFavorites() }, [])

  const fetchFavorites = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await favoriteAPI.getAll()
      const data = response.data?.favorites || response.data || []
      setFavorites(data)
    } catch (err) {
      setError('Failed to load favorites')
    } finally {
      setLoading(false)
    }
  }

  const removeFromFavorites = async (itemId) => {
    try {
      setRemovingId(itemId)
      await favoriteAPI.remove(itemId)
      setFavorites(prev => prev.filter(item => (item.menu_item_id || item.id) !== itemId))
    } catch (err) {
      setError('Failed to remove favorite')
    } finally {
      setRemovingId(null)
    }
  }

  const handleAddToCart = (item) => {
    const menuItem = item.menu_item || item
    addToCart({
      id:       menuItem.id,
      name:     menuItem.name,
      price:    menuItem.price,
      image:    menuItem.image_url || menuItem.image,
      quantity: 1,
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Favorites</h1>
          <p className="text-muted-foreground mt-1">
            {favorites.length} {favorites.length === 1 ? 'item' : 'items'} saved
          </p>
        </div>
        <Link to="/menu" className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
          <ChefHat className="w-4 h-4" />
          Browse Menu
        </Link>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-3 text-sm">{error}</div>
      )}

      {/* Empty State */}
      {favorites.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-xl border border-border">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
            <Heart className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">No favorites yet</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Start exploring our menu and save your favorite dishes for quick access
          </p>
          <Link to="/menu" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
            Explore Menu
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((fav) => {
            const item   = fav.menu_item || fav
            const favId  = fav.menu_item_id || fav.id
            return (
              <div key={favId} className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-300">
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  {item.image_url || item.image ? (
                    <img
                      src={
  item.image_url 
    ? `http://localhost:8000/storage/${item.image_url}` 
    : `http://localhost:8000/storage/${item.image}`
}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-luxury-gray-800 flex items-center justify-center">
                      <ChefHat className="w-12 h-12 text-luxury-gray-600" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    <span className="px-3 py-1 bg-background/90 backdrop-blur-sm text-xs font-medium rounded-full">
                      {item.category?.name || item.category || '—'}
                    </span>
                  </div>
                  <button
                    onClick={() => removeFromFavorites(favId)}
                    disabled={removingId === favId}
                    className="absolute top-3 right-3 p-2 bg-background/90 backdrop-blur-sm rounded-full hover:bg-destructive hover:text-destructive-foreground transition-colors disabled:opacity-50"
                  >
                    {removingId === favId ? (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-foreground line-clamp-1">{item.name}</h3>
                    {item.rating && (
                      <div className="flex items-center gap-1 text-amber-500 shrink-0">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-sm font-medium">{item.rating}</span>
                      </div>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{item.description}</p>
                  )}
                  {item.preparation_time && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
                      <Clock className="w-4 h-4" />
                      {item.preparation_time} min
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-primary">
                      {item.price} MAD
                    </span>
                    <button
                      onClick={() => handleAddToCart(fav)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-sm rounded-lg hover:bg-primary/90 transition-colors"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Quick Actions */}
      {favorites.length > 0 && (
        <div className="flex flex-wrap gap-4 pt-6 border-t border-border">
          <button
            onClick={() => favorites.forEach(item => handleAddToCart(item))}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            <ShoppingCart className="w-5 h-5" />
            Add All to Cart
          </button>
        </div>
      )}
    </div>
  )
}