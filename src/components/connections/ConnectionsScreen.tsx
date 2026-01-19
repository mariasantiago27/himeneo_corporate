import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { getMatches } from '../../services/firebase/matches'
import { getUserChats, subscribeToUserChats } from '../../services/firebase/chats'
import { getUserData } from '../../services/firebase/users'
import { Match, Chat, User } from '../../types'

interface ConnectionItem {
  id: string
  matchId: string
  name: string
  avatar: string
  lastMessage?: string
  timestamp?: string
  unread: boolean
}

interface ConnectionItemProps {
  connection: ConnectionItem
  onPress: () => void
}

const ConnectionItem = ({ connection, onPress }: ConnectionItemProps) => {
  return (
    <button
      onClick={onPress}
      className="w-full flex items-center gap-3 px-4 py-3 bg-white hover:bg-gray-50 active:bg-gray-100 transition-colors border-b border-gray-100"
    >
      {/* Avatar circular */}
      <div className="relative flex-shrink-0">
        <img
          src={connection.avatar}
          alt={connection.name}
          className="w-12 h-12 rounded-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement
            target.style.display = 'none'
            const parent = target.parentElement
            if (parent) {
              parent.className += ' bg-gradient-to-br from-secondary-medium/20 via-primary/10 to-secondary-medium/20 w-12 h-12 rounded-full'
            }
          }}
        />
        {/* Badge de no leídos */}
        {connection.unread && (
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full border-2 border-white" />
        )}
      </div>

      {/* Contenido */}
      <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-base font-semibold text-secondary-dark truncate">
              {connection.name}
            </h3>
          </div>
          <p className="text-sm text-gray-500 truncate">{connection.lastMessage}</p>
        </div>

        {/* Timestamp */}
        <div className="flex-shrink-0 flex flex-col items-end gap-1">
          <span className="text-xs text-gray-400">{connection.timestamp}</span>
          {connection.unread && (
            <div className="w-2 h-2 bg-primary rounded-full" />
          )}
        </div>
      </div>
    </button>
  )
}

const EmptyConnectionsState = () => {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 min-h-[60vh]">
      <div className="w-32 h-32 mb-6 flex items-center justify-center">
        <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/10 via-primary/5 to-secondary-medium/10 flex items-center justify-center">
          <svg
            className="w-16 h-16 text-primary/40"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </div>
      </div>

      <h2 className="text-xl font-light text-secondary-dark text-center mb-2">
        Himeneo aún no ha hecho su magia
      </h2>
      <p className="text-sm text-gray-500 text-center max-w-sm leading-relaxed">
        Cuando hagas match con alguien, aparecerá aquí
      </p>
    </div>
  )
}

export const ConnectionsScreen = () => {
  const navigate = useNavigate()
  const { currentUser } = useAuth()
  const [connections, setConnections] = useState<ConnectionItem[]>([])
  const [loading, setLoading] = useState(true)

  // Función para procesar chats y convertirlos en conexiones
  const processChatsToConnections = async (chats: any[]) => {
    if (!currentUser) return []

    try {
      // Obtener matches una sola vez
      const matches = await getMatches(currentUser.uid)
      
      // Para cada chat, obtener el otro usuario
      const connectionsPromises = chats.map(async (chat) => {
        // Obtener el otro participante
        const otherUserId = chat.participants.find((id: string) => id !== currentUser.uid)
        if (!otherUserId) {
          console.warn('⚠️ Chat sin otro participante:', chat.id)
          return null
        }

        const otherUser = await getUserData(otherUserId)
        if (!otherUser) {
          console.warn('⚠️ No se pudo obtener datos del usuario:', otherUserId)
          return null
        }

        // Obtener el match asociado
        const match = matches.find(
          (m) =>
            (m.user1Id === currentUser.uid && m.user2Id === otherUserId) ||
            (m.user1Id === otherUserId && m.user2Id === currentUser.uid)
        )

        // Formatear timestamp
        let timestamp = ''
        if (chat.lastMessageAt) {
          const now = new Date()
          const messageDate = chat.lastMessageAt
          const diffMs = now.getTime() - messageDate.getTime()
          const diffMins = Math.floor(diffMs / 60000)
          const diffHours = Math.floor(diffMs / 3600000)
          const diffDays = Math.floor(diffMs / 86400000)

          if (diffMins < 1) timestamp = 'Ahora'
          else if (diffMins < 60) timestamp = `${diffMins}m`
          else if (diffHours < 24) timestamp = `${diffHours}h`
          else if (diffDays === 1) timestamp = 'Ayer'
          else if (diffDays < 7) {
            const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
            timestamp = days[messageDate.getDay()]
          } else {
            timestamp = messageDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
          }
        }

        return {
          id: chat.id,
          matchId: match?.id || chat.matchId,
          name: otherUser.nombre,
          avatar: otherUser.imageUrl || 'https://via.placeholder.com/100x100',
          lastMessage: chat.lastMessage?.text,
          timestamp,
          unread: (chat.unreadCount || 0) > 0,
        } as ConnectionItem
      })

      const connectionsList = (await Promise.all(connectionsPromises)).filter(
        (c): c is ConnectionItem => c !== null
      )

      return connectionsList
    } catch (error) {
      console.error('❌ Error al procesar chats:', error)
      return []
    }
  }

  // Cargar conexiones iniciales
  useEffect(() => {
    const loadConnections = async () => {
      if (!currentUser) {
        setLoading(false)
        return
      }

      try {
        console.log('🔄 Cargando conexiones iniciales para usuario:', currentUser.uid)
        
        // Cargar chats iniciales
        const chats = await getUserChats(currentUser.uid)
        console.log('📊 Chats iniciales encontrados:', chats.length)
        
        const connectionsList = await processChatsToConnections(chats)
        console.log('✅ Conexiones iniciales cargadas:', connectionsList.length)
        setConnections(connectionsList)
      } catch (error) {
        console.error('❌ Error al cargar conexiones:', error)
      } finally {
        setLoading(false)
      }
    }

    loadConnections()
  }, [currentUser])

  // Suscribirse a cambios en tiempo real
  useEffect(() => {
    if (!currentUser) return

    console.log('🔄 Suscribiéndose a cambios de chats en tiempo real...')
    
    const unsubscribe = subscribeToUserChats(currentUser.uid, async (chats) => {
      console.log('📨 Chats actualizados en tiempo real:', chats.length)
      const connectionsList = await processChatsToConnections(chats)
      console.log('✅ Conexiones actualizadas:', connectionsList.length)
      setConnections(connectionsList)
    })

    return () => {
      console.log('🔌 Desuscribiéndose de cambios de chats')
      unsubscribe()
    }
  }, [currentUser])

  const handleConnectionPress = (chatId: string) => {
    navigate(`/chat/${chatId}`)
  }

  return (
    <div className="screen-full flex flex-col bg-white overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-secondary-medium/20 px-3 sm:px-4 py-2 sm:py-3">
        <h1 className="text-base sm:text-lg font-semibold text-primary text-center">
          Conexiones
        </h1>
      </div>

      {/* Lista de conexiones */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-gray-500">Cargando conexiones...</div>
          </div>
        ) : connections.length > 0 ? (
          <div className="max-w-md mx-auto w-full">
            {connections.map((connection) => (
              <ConnectionItem
                key={connection.id}
                connection={connection}
                onPress={() => handleConnectionPress(connection.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyConnectionsState />
        )}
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

          {/* CONECTA (activo) */}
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
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
            <span className="text-[10px] sm:text-xs font-semibold text-primary uppercase tracking-wide truncate w-full text-center">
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
    </div>
  )
}
