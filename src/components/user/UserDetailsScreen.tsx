import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getUserData } from '../../services/firebase/users'
import { User } from '../../types'

export const UserDetailsScreen = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      if (!id) {
        setLoading(false)
        return
      }

      try {
        const userData = await getUserData(id)
        setUser(userData)
      } catch (error) {
        console.error('Error al cargar usuario:', error)
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [id])

  const handleGoBack = () => {
    navigate(-1) // Navegar a la página anterior
  }

  if (loading) {
    return (
      <div className="screen-full flex items-center justify-center">
        <div className="text-gray-500">Cargando perfil...</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="screen-full flex items-center justify-center">
        <div className="text-gray-500 text-center">
          <p>Usuario no encontrado</p>
          <button onClick={handleGoBack} className="mt-4 text-primary underline">
            Volver
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen-full flex flex-col bg-white overflow-hidden">
      {/* Hero superior - Contenedor de imagen con degradado */}
      <div className="relative w-full" style={{ height: '75vh', marginRight: 0, paddingRight: 0 }}>
        {/* Imagen de perfil */}
        <img
          src={user.imageUrl || 'https://via.placeholder.com/400x600'}
          alt={`${user.nombre} ${user.apellido}`}
          className="w-full h-full object-cover relative z-[1]"
          style={{ 
            borderBottomLeftRadius: '2.5rem', 
            borderBottomRightRadius: '2.5rem',
            objectPosition: 'center top'
          }}
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.style.display = 'none'
            const parent = target.parentElement
            if (parent) {
              parent.className += ' bg-gradient-to-br from-secondary-medium/20 via-primary/10 to-secondary-medium/20'
            }
          }}
        />

        {/* Degradado para fundir con la card blanca - DENTRO del contenedor de imagen */}
        <div 
          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 via-black/30 to-transparent pointer-events-none z-[2]"
          style={{ 
            height: '40%',
            borderBottomLeftRadius: '2.5rem',
            borderBottomRightRadius: '2.5rem'
          }}
        />

        {/* Botón back (flecha) - arriba izquierda, flotante, icono blanco */}
        <button
          onClick={handleGoBack}
          className="absolute top-4 left-4 w-10 h-10 flex items-center justify-center text-white z-10"
          style={{ background: 'transparent' }}
          aria-label="Volver"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={2.5}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

      </div>

      {/* Contenido con scroll */}
      <div className="flex-1 overflow-y-auto">
        <div className="bg-white pb-24" style={{ marginRight: 0, paddingRight: 0 }}>
          {/* Card blanca - Totalmente visible con bordes redondeados arriba y abajo */}
          <div 
            className="mx-4 mt-4 bg-white rounded-3xl p-6 mb-6 relative z-10" 
            style={{ 
              boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.08), 0 4px 16px rgba(0, 0, 0, 0.12), 0 8px 24px rgba(0, 0, 0, 0.08)'
            }}
          >
            {/* Header del perfil */}
            <div className="mb-6">
              {/* Nombre + edad y badge en la misma línea */}
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h1 className="text-3xl sm:text-4xl font-medium text-[#88304e] tracking-wide">
                  {user.nombre}, {user.edad}
                </h1>
                {/* Badge "MESA" - Cápsula, fondo rosa claro, alineado a la derecha del nombre */}
                {user.mesa && (
                  <span className="inline-block px-3 py-1.5 bg-pink-100 text-[#88304e] text-xs font-semibold rounded-full uppercase tracking-wide flex-shrink-0">
                    {user.mesa}
                  </span>
                )}
              </div>
            </div>

            {/* Sección "Sobre mí" - Dentro de la card */}
            {user.descripcion && (
              <div>
                <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  SOBRE MÍ
                </h2>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed text-left">
                  {user.descripcion}
                </p>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  )
}
