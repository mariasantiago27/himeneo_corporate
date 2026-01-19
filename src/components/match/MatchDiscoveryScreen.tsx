import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getUnseenUsers, getAllCompatibleUsers } from '../../services/firebase/users'
import { createSwipe, getMatches } from '../../services/firebase/matches'
import { createChat } from '../../services/firebase/chats'
import { Match } from '../../types'
import { DEFAULT_WEDDING_ID } from '../../config/constants'
import { User } from '../../types'
import { EmptyMatchState } from './EmptyMatchState'
import { MatchModal } from './MatchModal'

// Nombre de los novios - debe coincidir con LoginForm
const COUPLE_NAMES = 'María & Juan'
const WEDDING_LOCATION = 'The Grand Hall'

export const MatchDiscoveryScreen = () => {
  const navigate = useNavigate()
  const { currentUser, userData } = useAuth()
  const [profiles, setProfiles] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [showMatchModal, setShowMatchModal] = useState(false)
  const [matchedUser, setMatchedUser] = useState<User | null>(null)
  const [currentMatch, setCurrentMatch] = useState<Match | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  // Cargar usuarios no vistos
  useEffect(() => {
    const loadProfiles = async () => {
      if (!currentUser || !userData) {
        setLoading(false)
        return
      }

      try {
        console.log('🔄 Cargando perfiles para:', {
          userId: currentUser.uid,
          userName: userData.nombre,
          weddingId: userData.weddingId || DEFAULT_WEDDING_ID,
          genero: userData.genero,
          interesadoEn: userData.interesadoEn,
        })
        
        const unseenUsers = await getUnseenUsers(
          currentUser.uid, 
          userData.weddingId || DEFAULT_WEDDING_ID,
          userData // Pasar los datos del usuario actual para filtrar por preferencias
        )
        
        console.log('✅ Perfiles cargados:', unseenUsers.length, unseenUsers)
        setProfiles(unseenUsers)
      } catch (error) {
        console.error('❌ Error al cargar perfiles:', error)
      } finally {
        setLoading(false)
      }
    }

    loadProfiles()
  }, [currentUser, userData])

  const currentProfile = currentIndex < profiles.length ? profiles[currentIndex] : null
  const isEmpty = !loading && (currentIndex >= profiles.length || !currentProfile)

  const handleReset = async () => {
    console.log('🔄 handleReset llamado')
    setCurrentIndex(0)
    setDragOffset({ x: 0, y: 0 })
    setIsDragging(false)
    setShowMatchModal(false)
    setMatchedUser(null)
    setCurrentMatch(null)
    setLoading(true)

    // Recargar los perfiles (mostrar todos los compatibles, ignorando swipes)
    if (currentUser && userData) {
      try {
        console.log('🔄 Recargando todos los usuarios compatibles (ignorando swipes)...', {
          userId: currentUser.uid,
          weddingId: userData.weddingId || DEFAULT_WEDDING_ID,
        })
        
        // Usar getAllCompatibleUsers para mostrar todos los usuarios compatibles
        // sin filtrar por swipes (para poder "volver a empezar")
        const allCompatibleUsers = await getAllCompatibleUsers(
          currentUser.uid, 
          userData.weddingId || DEFAULT_WEDDING_ID,
          userData
        )
        console.log('✅ Perfiles recargados:', allCompatibleUsers.length, allCompatibleUsers)
        setProfiles(allCompatibleUsers)
        
        if (allCompatibleUsers.length === 0) {
          console.log('ℹ️ No hay usuarios compatibles disponibles.')
        }
      } catch (error) {
        console.error('❌ Error al recargar perfiles:', error)
      } finally {
        setLoading(false)
      }
    } else {
      console.log('❌ No hay currentUser o userData')
      setLoading(false)
    }
  }

  const handleReject = async (e?: React.MouseEvent) => {
    e?.preventDefault()
    e?.stopPropagation()
    
    if (!currentProfile || !currentUser || !userData || isProcessing) {
      console.log('❌ No se puede rechazar:', { currentProfile, currentUser, userData, isProcessing })
      return
    }

    setIsProcessing(true)
    setDragOffset({ x: 0, y: 0 })
    setIsDragging(false)

    try {
      console.log('🔄 Rechazando usuario:', currentProfile.nombre)
      await createSwipe({
        fromUserId: currentUser.uid,
        toUserId: currentProfile.id,
        weddingId: userData.weddingId || DEFAULT_WEDDING_ID,
        type: 'reject',
      })
      console.log('✅ Usuario rechazado:', currentProfile.nombre)
      setCurrentIndex((prev) => prev + 1)
    } catch (error) {
      console.error('❌ Error al rechazar:', error)
      alert('Error al rechazar usuario. Por favor, intenta de nuevo.')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleLike = async (e?: React.MouseEvent) => {
    e?.preventDefault()
    e?.stopPropagation()
    
    if (!currentProfile || !currentUser || !userData || isProcessing) {
      console.log('❌ No se puede dar like:', { currentProfile, currentUser, userData, isProcessing })
      return
    }

    setIsProcessing(true)
    setDragOffset({ x: 0, y: 0 })
    setIsDragging(false)

    try {
      console.log('🔄 Dando like a usuario:', currentProfile.nombre)
      console.log('📝 Datos del swipe:', {
        fromUserId: currentUser.uid,
        toUserId: currentProfile.id,
        weddingId: userData.weddingId || DEFAULT_WEDDING_ID,
        type: 'like',
      })
      
      await createSwipe({
        fromUserId: currentUser.uid,
        toUserId: currentProfile.id,
        weddingId: userData.weddingId || DEFAULT_WEDDING_ID,
        type: 'like',
      })
      console.log('✅ Like registrado en Firestore:', currentProfile.nombre)

      // Esperar un poco para que se procese el match
      await new Promise(resolve => setTimeout(resolve, 500))

      // Verificar si hay match
      console.log('🔍 Verificando matches...')
      const matches = await getMatches(currentUser.uid)
      console.log('📊 Matches encontrados:', matches.length, matches)
      
      const newMatch = matches.find(
        (match) =>
          (match.user1Id === currentUser.uid && match.user2Id === currentProfile.id) ||
          (match.user1Id === currentProfile.id && match.user2Id === currentUser.uid)
      )

      if (newMatch) {
        console.log('🎉 ¡Match encontrado!', newMatch)
        setMatchedUser(currentProfile)
        setCurrentMatch(newMatch)
        setShowMatchModal(true)
      } else {
        console.log('ℹ️ No hay match aún')
      }

      setCurrentIndex((prev) => prev + 1)
    } catch (error: any) {
      console.error('❌ Error al dar like:', error)
      console.error('❌ Detalles del error:', {
        code: error.code,
        message: error.message,
        stack: error.stack,
      })
      alert(`Error al dar like: ${error.message || 'Error desconocido'}. Por favor, intenta de nuevo.`)
    } finally {
      setIsProcessing(false)
    }
  }

  // Funcionalidad de swipe
  const handleStart = (clientX: number, clientY: number) => {
    setDragStart({ x: clientX, y: clientY })
    setDragOffset({ x: 0, y: 0 })
    setIsDragging(true)
  }

  const handleMove = (clientX: number, clientY: number) => {
    if (!isDragging) return
    const deltaX = clientX - dragStart.x
    const deltaY = clientY - dragStart.y
    setDragOffset({ x: deltaX, y: deltaY })
  }

  const handleEnd = async () => {
    if (!isDragging || isProcessing) {
      setDragOffset({ x: 0, y: 0 })
      setIsDragging(false)
      return
    }
    
    const threshold = 80 // Píxeles mínimos para activar swipe
    const velocity = Math.abs(dragOffset.x) // Velocidad aproximada

    if (Math.abs(dragOffset.x) > threshold || velocity > 50) {
      // Reset primero para que la animación se vea bien
      setDragOffset({ x: 0, y: 0 })
      setIsDragging(false)
      
      if (dragOffset.x > 0) {
        // Swipe derecha = Like
        await handleLike()
      } else {
        // Swipe izquierda = Rechazar
        await handleReject()
      }
    } else {
      // Reset si no se alcanzó el threshold
      setDragOffset({ x: 0, y: 0 })
      setIsDragging(false)
    }
  }

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault()
    const touch = e.touches[0]
    handleStart(touch.clientX, touch.clientY)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault()
    if (!isDragging) return
    const touch = e.touches[0]
    handleMove(touch.clientX, touch.clientY)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault()
    handleEnd()
  }

  // Mouse events (para desktop)
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    handleStart(e.clientX, e.clientY)
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return
    e.preventDefault()
    handleMove(e.clientX, e.clientY)
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDragging) return
    e.preventDefault()
    handleEnd()
  }

  // Añadir event listeners globales para mouse (cuando se arrastra fuera del elemento)
  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseMove = (e: MouseEvent) => {
        handleMove(e.clientX, e.clientY)
      }
      const handleGlobalMouseUp = () => {
        handleEnd()
      }
      window.addEventListener('mousemove', handleGlobalMouseMove)
      window.addEventListener('mouseup', handleGlobalMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleGlobalMouseMove)
        window.removeEventListener('mouseup', handleGlobalMouseUp)
      }
    }
  }, [isDragging, dragStart])

  // Rotación y desplazamiento de la tarjeta durante el swipe
  const rotation = dragOffset.x * 0.1 // Rotación basada en el desplazamiento horizontal
  const opacity = isDragging ? 1 - Math.abs(dragOffset.x) / 300 : 1 // Opacidad que disminuye al arrastrar
  
  const cardStyle = isDragging
    ? {
        transform: `translateX(${dragOffset.x}px) translateY(${dragOffset.y * 0.2}px) rotate(${rotation}deg)`,
        opacity: Math.max(0.5, opacity),
        transition: 'none',
      }
    : {
        transform: 'translateX(0) translateY(0) rotate(0deg)',
        opacity: 1,
        transition: 'transform 0.3s ease-out, opacity 0.3s ease-out',
      }

  return (
    <div className="screen-full flex flex-col bg-white overflow-hidden">
      {/* Header - Responsive móvil */}
      <div className="bg-white border-b border-secondary-medium/20 px-3 py-2 flex-shrink-0">
        <div className="flex items-center justify-between">
          {/* Logo y texto Himeneo a la izquierda */}
          <div className="flex items-center gap-2">
            <span className="text-base sm:text-lg font-semibold text-primary">Himeneo</span>
          </div>

          {/* Nombres de novios y ubicación a la derecha */}
          <div className="flex flex-col items-end">
            <span className="text-xs sm:text-sm font-semibold text-primary">{COUPLE_NAMES}</span>
            <span className="text-[10px] sm:text-xs text-primary">{WEDDING_LOCATION}</span>
          </div>
        </div>
      </div>

      {/* Contenido principal - Tarjeta de match y botones */}
      <div className="flex-1 flex flex-col items-center justify-center px-3 pb-28 min-h-0" style={{ paddingTop: '10vh' }}>
        {loading ? (
          <div className="flex items-center justify-center">
            <div className="text-gray-500">Cargando perfiles...</div>
          </div>
        ) : isEmpty || !currentProfile ? (
          <EmptyMatchState onReset={handleReset} />
        ) : (
          <>
            {/* Tarjeta swipeable - Responsive móvil */}
            <div className="w-full max-w-[92vw] aspect-[3/4.5] relative mb-3" style={{ maxHeight: '85vh' }}>
              <div
                ref={cardRef}
                className="absolute inset-0 rounded-3xl overflow-hidden shadow-2xl bg-white touch-none cursor-grab active:cursor-grabbing select-none"
                style={cardStyle}
                onTouchStart={(e) => {
                  // No iniciar drag si el clic es en un botón
                  if ((e.target as HTMLElement).closest('button')) {
                    return
                  }
                  handleTouchStart(e)
                }}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onMouseDown={(e) => {
                  // No iniciar drag si el clic es en un botón
                  if ((e.target as HTMLElement).closest('button')) {
                    return
                  }
                  handleMouseDown(e)
                }}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleEnd}
              >
                {/* Imagen */}
                <div className="w-full h-full relative">
                  <img
                    src={currentProfile.imageUrl || 'https://via.placeholder.com/400x600'}
                    alt={`${currentProfile.nombre} ${currentProfile.apellido}`}
                    className="w-full h-full object-cover pointer-events-none"
                    draggable={false}
                    onError={(e) => {
                      // Fallback si la imagen no carga
                      const target = e.target as HTMLImageElement
                      target.style.display = 'none'
                      const parent = target.parentElement
                      if (parent) {
                        parent.className += ' bg-gradient-to-br from-secondary-medium/20 via-primary/10 to-secondary-medium/20'
                      }
                    }}
                  />

                  {/* Overlay inferior - Nombre y botones - Responsive móvil */}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/30 via-black/15 to-transparent pt-20 sm:pt-24 pb-6 sm:pb-8 px-5 sm:px-7">
                    <div className="flex items-end justify-between gap-3 sm:gap-4">
                      {/* Nombre */}
                      <h2 className="text-4xl sm:text-5xl md:text-6xl font-light text-white drop-shadow-[0_3px_6px_rgba(0,0,0,0.6)] tracking-wide leading-tight flex-1">
                        {currentProfile.nombre}
                      </h2>

                      {/* Botones de acción - Al lado derecho del nombre */}
                      <div 
                        className="flex items-center gap-2 sm:gap-3 flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                      >
                        {/* Botón Rechazar */}
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            handleReject(e)
                          }}
                          onMouseDown={(e) => e.stopPropagation()}
                          onTouchStart={(e) => e.stopPropagation()}
                          disabled={isProcessing}
                          className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white flex items-center justify-center hover:bg-gray-50 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed z-10"
                          style={{ boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' }}
                          aria-label="Rechazar"
                        >
                          <svg
                            className="w-5 h-5 sm:w-6 sm:h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M6 18L18 6M6 6l12 12"
                              className="text-black"
                            />
                          </svg>
                        </button>

                        {/* Botón Like/Match - Acción principal */}
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            handleLike(e)
                          }}
                          onMouseDown={(e) => e.stopPropagation()}
                          onTouchStart={(e) => e.stopPropagation()}
                          disabled={isProcessing}
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-primary flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed z-10"
                          style={{ boxShadow: '0 3px 6px rgba(0, 0, 0, 0.15)' }}
                          aria-label="Match"
                        >
                          <svg
                            className="w-7 h-7 sm:w-8 sm:h-8"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                              fill="white"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </>
        )}
      </div>

      {/* Bottom Navigation - Fixed */}
      <div 
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-secondary-medium/20 px-2 sm:px-4 py-2 z-50"
        style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-center justify-around max-w-md mx-auto">
          {/* DESCUBRE (activo) */}
          <button className="flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 sm:py-2 min-w-0 flex-1">
            <div className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center relative">
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-primary"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                {/* Icono de estrella - para descubrir */}
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
            <span className="text-[10px] sm:text-xs font-semibold text-primary uppercase tracking-wide truncate w-full text-center">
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
                {/* Icono de corazón - para conectar */}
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

          {/* EXPLORA */}
          <button
            onClick={() => navigate('/catalog')}
            className="flex flex-col items-center gap-0.5 sm:gap-1 py-1.5 sm:py-2 min-w-0 flex-1"
          >
            <div className="w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center">
              <svg
                className="w-5 h-5 sm:w-6 sm:h-6 text-secondary-medium"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {/* Icono de catálogo/libro - para explorar */}
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                />
              </svg>
            </div>
            <span className="text-[10px] sm:text-xs font-medium text-secondary-medium uppercase tracking-wide truncate w-full text-center">
              EXPLORA
            </span>
          </button>
        </div>
      </div>

      {/* Modal de Match */}
      {matchedUser && (
        <MatchModal
          isOpen={showMatchModal}
          onClose={() => {
            setShowMatchModal(false)
            setMatchedUser(null)
            setCurrentMatch(null)
          }}
          onSendMessage={async () => {
            if (!currentMatch) {
              console.error('❌ No hay match para crear el chat')
              alert('Error: No hay match disponible para crear el chat.')
              return
            }

            try {
              console.log('🔄 Creando chat para el match:', currentMatch.id)
              console.log('📋 Match completo:', currentMatch)
              
              const chatId = await createChat(currentMatch)
              console.log('✅ Chat creado:', chatId)
              
              setShowMatchModal(false)
              setMatchedUser(null)
              setCurrentMatch(null)
              
              // Navegar directamente al chat
              navigate(`/chat/${chatId}`)
            } catch (error: any) {
              console.error('❌ Error al crear chat:', error)
              console.error('❌ Código de error:', error?.code)
              console.error('❌ Mensaje de error:', error?.message)
              
              const errorMessage = error?.code 
                ? `Error (${error.code}): ${error.message || 'Error desconocido'}`
                : 'Error al crear el chat. Por favor, intenta de nuevo.'
              
              alert(errorMessage)
              // Si falla, al menos navegar a connections
              setShowMatchModal(false)
              setMatchedUser(null)
              setCurrentMatch(null)
              navigate('/connections')
            }
          }}
          onContinueExploring={() => {
            setShowMatchModal(false)
            setMatchedUser(null)
            setCurrentMatch(null)
          }}
          user1Name={userData?.nombre || 'Tú'}
          user1Image={userData?.imageUrl || 'https://via.placeholder.com/400x400'}
          user2Name={matchedUser.nombre}
          user2Image={matchedUser.imageUrl || 'https://via.placeholder.com/400x400'}
        />
      )}
    </div>
  )
}
