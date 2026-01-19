import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getUsersByWedding } from '../../services/firebase/users'
import { DEFAULT_WEDDING_ID } from '../../config/constants'
import { User } from '../../types'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { db } from '../../services/firebase/config'

export const CatalogScreen = () => {
  const navigate = useNavigate()
  const { currentUser, userData } = useAuth()
  const [profiles, setProfiles] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userData) {
      setLoading(false)
      return
    }

    const weddingId = userData.weddingId || DEFAULT_WEDDING_ID

    // Cargar inicialmente
    const loadInitialProfiles = async () => {
      try {
        const users = await getUsersByWedding(weddingId)
        setProfiles(users)
        setLoading(false)
      } catch (error) {
        console.error('Error al cargar perfiles:', error)
        setLoading(false)
      }
    }

    loadInitialProfiles()

    // Suscribirse a cambios en tiempo real
    const q = query(
      collection(db, 'users'),
      where('weddingId', '==', weddingId)
    )

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const users = snapshot.docs.map((doc) => {
          const data = doc.data()
          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
          } as User
        })
        console.log('📊 Usuarios actualizados en tiempo real:', users.length)
        setProfiles(users)
        setLoading(false)
      },
      (error) => {
        console.error('Error en suscripción de usuarios:', error)
        setLoading(false)
      }
    )

    return () => {
      unsubscribe()
    }
  }, [userData, currentUser])

  const handleCardClick = (userId: string) => {
    navigate(`/user/${userId}`)
  }

  return (
    <div className="screen-full flex flex-col bg-white overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-secondary-medium/20 px-3 sm:px-4 py-2 sm:py-3">
        <h1 className="text-base sm:text-lg font-semibold text-primary">
          Catálogo de solteros
        </h1>
      </div>

      {/* Contenido con scroll */}
      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-6 pb-24">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-gray-500">Cargando catálogo...</div>
            </div>
          ) : profiles.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-gray-500 text-center">
                <p>No hay perfiles disponibles</p>
              </div>
            </div>
          ) : (
            /* Grid de 2 columnas */
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
              {profiles.map((profile) => (
                <div
                  key={profile.id}
                  onClick={() => handleCardClick(profile.id)}
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-white shadow-md cursor-pointer hover:shadow-lg transition-shadow active:scale-[0.98]"
                >
                  {/* Imagen del perfil */}
                  <img
                    src={profile.imageUrl || 'https://via.placeholder.com/400x600'}
                    alt={`${profile.nombre} ${profile.apellido}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      const parent = target.parentElement
                      if (parent) {
                        parent.className += ' bg-gradient-to-br from-secondary-medium/20 via-primary/10 to-secondary-medium/20'
                      }
                    }}
                  />

                  {/* Overlay suave con degradado en la parte inferior */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 via-black/30 to-transparent pt-16 pb-4 px-4">
                    {/* Nombre + edad */}
                    <p className="text-white text-base font-medium tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                      {profile.nombre}, {profile.edad}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation - Fixed */}
      <div
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-secondary-medium/20 px-2 sm:px-4 py-2 z-50"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-center justify-around max-w-md mx-auto">
          {/* DESCUBRE */}
          <button
            onClick={() => navigate('/match-discovery')}
            className="flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 sm:py-2 min-w-0 flex-1"
          >
            <div className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center relative">
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-secondary-medium"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
            <span className="text-[10px] sm:text-xs font-medium text-secondary-medium uppercase tracking-wide truncate w-full text-center">
              DESCUBRE
            </span>
          </button>

          {/* CONECTA */}
          <button
            onClick={() => navigate('/connections')}
            className="flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 sm:py-2 min-w-0 flex-1"
          >
            <div className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center">
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-secondary-medium"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
            <span className="text-[10px] sm:text-xs font-medium text-secondary-medium uppercase tracking-wide truncate w-full text-center">
              CONECTA
            </span>
          </button>

          {/* EXPLORA (activo) */}
          <button className="flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 sm:py-2 min-w-0 flex-1">
            <div className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center">
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <span className="text-[10px] sm:text-xs font-semibold text-primary uppercase tracking-wide truncate w-full text-center">
              EXPLORA
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
