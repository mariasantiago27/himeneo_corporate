import { useNavigate, useParams } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getChat, getChatMessages } from '../../services/firebase/chats'
import { subscribeToChatMessages, sendMessage, markMessagesAsRead } from '../../services/firebase/chats'
import { getUserData } from '../../services/firebase/users'
import { Message, Chat, User } from '../../types'

interface MessageDisplay {
  id: string
  type: 'date' | 'sent' | 'received'
  content: string
  timestamp?: string
  avatar?: string
  showAvatar: boolean
}

interface MessageBubbleProps {
  message: MessageDisplay
  isLastInGroup: boolean
}

const MessageBubble = ({ message, isLastInGroup }: MessageBubbleProps) => {
  if (message.type === 'date') {
    return (
      <div className="flex justify-center my-4">
        <span className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full">
          {message.content}
        </span>
      </div>
    )
  }

  const isSent = message.type === 'sent'

  return (
    <div className={`flex items-end gap-2 mb-2 ${isSent ? 'flex-row' : 'flex-row-reverse'}`}>
      {/* Avatar - izquierda para enviados, derecha para recibidos */}
      {message.showAvatar ? (
        <div className="flex-shrink-0 w-6 h-6">
          {message.avatar && message.avatar !== 'https://via.placeholder.com/100x100' ? (
            <img
              src={message.avatar}
              alt=""
              className="w-6 h-6 rounded-full object-cover border border-gray-200"
              onError={(e) => {
                console.error('❌ Error al cargar avatar del mensaje:', message.avatar)
                const target = e.target as HTMLImageElement
                const parent = target.parentElement
                if (parent) {
                  parent.innerHTML = `
                    <div class="w-6 h-6 rounded-full bg-gradient-to-br from-secondary-medium/20 via-primary/10 to-secondary-medium/20 flex items-center justify-center">
                      <span class="text-primary text-[8px] font-semibold">${message.avatar ? 'U' : ''}</span>
                    </div>
                  `
                }
              }}
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-secondary-medium/20 via-primary/10 to-secondary-medium/20 flex items-center justify-center border border-gray-200">
              <span className="text-primary text-[8px] font-semibold">U</span>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-shrink-0 w-6 h-6" />
      )}

      {/* Burbuja de mensaje */}
      <div className={`flex flex-col ${isSent ? 'items-start' : 'items-end'} max-w-[75%]`}>
        <div
          className={`px-4 py-2.5 rounded-2xl ${
            isSent
              ? 'bg-gray-200 text-gray-900 rounded-bl-md'
              : 'bg-primary text-white rounded-br-md'
          }`}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {message.content}
          </p>
        </div>
        {isLastInGroup && (
          <span className={`text-[10px] text-gray-400 mt-1 ${isSent ? 'ml-1' : 'mr-1'}`}>
            {message.timestamp}
          </span>
        )}
      </div>
    </div>
  )
}

export const ChatScreen = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const { currentUser, userData } = useAuth()
  const [messageInput, setMessageInput] = useState('')
  const [chat, setChat] = useState<Chat | null>(null)
  const [otherUser, setOtherUser] = useState<User | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [displayMessages, setDisplayMessages] = useState<MessageDisplay[]>([])
  const [loading, setLoading] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const loadChat = async () => {
      if (!id || !currentUser) {
        setLoading(false)
        return
      }

      try {
        console.log('🔄 Cargando chat:', id)
        
        const chatData = await getChat(id)
        if (!chatData) {
          console.warn('⚠️ Chat no encontrado:', id)
          setLoading(false)
          return
        }

        console.log('✅ Chat cargado:', chatData)
        setChat(chatData)

        // Obtener el otro usuario
        const otherUserId = chatData.participants.find((uid) => uid !== currentUser.uid)
        if (otherUserId) {
          const otherUserData = await getUserData(otherUserId)
          console.log('✅ Otro usuario cargado:', {
            id: otherUserId,
            nombre: otherUserData?.nombre,
            imageUrl: otherUserData?.imageUrl,
          })
          setOtherUser(otherUserData)
        }
        
        // Log del usuario actual
        console.log('👤 Usuario actual:', {
          id: currentUser.uid,
          nombre: userData?.nombre,
          imageUrl: userData?.imageUrl,
        })

        // Cargar mensajes iniciales
        console.log('🔄 Cargando mensajes iniciales...')
        const initialMessages = await getChatMessages(id)
        console.log('📊 Mensajes iniciales cargados:', initialMessages.length, initialMessages)
        setMessages(initialMessages)

        // Marcar mensajes como leídos
        await markMessagesAsRead(id, currentUser.uid)
      } catch (error) {
        console.error('❌ Error al cargar chat:', error)
      } finally {
        setLoading(false)
      }
    }

    loadChat()
  }, [id, currentUser])

  // Suscribirse a mensajes en tiempo real
  useEffect(() => {
    if (!id) return

    console.log('🔄 Suscribiéndose a mensajes en tiempo real para chat:', id)
    
    const unsubscribe = subscribeToChatMessages(id, (newMessages) => {
      console.log('📨 Nuevos mensajes recibidos:', newMessages.length)
      console.log('📨 Mensajes:', newMessages.map(m => ({ id: m.id, text: m.text, senderId: m.senderId })))
      setMessages(newMessages)
      
      // Marcar como leídos cuando lleguen nuevos mensajes
      if (currentUser) {
        markMessagesAsRead(id, currentUser.uid).catch(err => {
          console.warn('⚠️ Error al marcar mensajes como leídos:', err)
        })
      }
    })

    return () => {
      console.log('🔌 Desuscribiéndose de mensajes')
      unsubscribe()
    }
  }, [id, currentUser])

  // Formatear mensajes para mostrar
  useEffect(() => {
    if (messages.length === 0) {
      setDisplayMessages([])
      return
    }

    const formatted: MessageDisplay[] = []
    let lastDate: string | null = null

    messages.forEach((msg, index) => {
      const msgDate = new Date(msg.createdAt)
      const dateStr = msgDate.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
      })

      // Agregar divisor de fecha si cambió el día
      if (dateStr !== lastDate) {
        const timeStr = msgDate.toLocaleTimeString('es-ES', {
          hour: '2-digit',
          minute: '2-digit',
        })
        formatted.push({
          id: `date-${msgDate.getTime()}`,
          type: 'date',
          content: `${dateStr.toUpperCase()} • ${timeStr}`,
          showAvatar: false,
        })
        lastDate = dateStr
      }

      const isSent = msg.senderId === currentUser?.uid
      const prevMsg = index > 0 ? messages[index - 1] : null
      const shouldShowAvatar =
        !prevMsg ||
        prevMsg.senderId !== msg.senderId ||
        new Date(msg.createdAt).getTime() - new Date(prevMsg.createdAt).getTime() > 300000 // 5 minutos

      const timeStr = msgDate.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      })

      // Determinar el avatar correcto
      const avatarUrl = isSent 
        ? (userData?.imageUrl || 'https://via.placeholder.com/100x100')
        : (otherUser?.imageUrl || 'https://via.placeholder.com/100x100')
      
      console.log('👤 Avatar para mensaje:', {
        messageId: msg.id,
        isSent,
        senderId: msg.senderId,
        currentUserId: currentUser?.uid,
        userDataImage: userData?.imageUrl,
        otherUserImage: otherUser?.imageUrl,
        avatarUrl,
        userDataName: userData?.nombre,
        otherUserName: otherUser?.nombre,
      })

      formatted.push({
        id: msg.id,
        type: isSent ? 'sent' : 'received',
        content: msg.text,
        timestamp: timeStr,
        avatar: avatarUrl,
        showAvatar: shouldShowAvatar,
      })
    })

    setDisplayMessages(formatted)
  }, [messages, currentUser, userData, otherUser])

  // Scroll al final cuando hay nuevos mensajes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [displayMessages])

  const handleGoBack = () => {
    navigate(-1)
  }

  const handleSendMessage = async () => {
    if (!messageInput.trim() || !id || !currentUser) return

    const messageText = messageInput.trim()
    setMessageInput('') // Limpiar el input inmediatamente para mejor UX

    try {
      console.log('📤 Enviando mensaje:', messageText)
      await sendMessage(id, currentUser.uid, messageText)
      console.log('✅ Mensaje enviado exitosamente')
      
      // La suscripción en tiempo real debería actualizar automáticamente
      // pero forzamos un scroll al final por si acaso
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    } catch (error) {
      console.error('❌ Error al enviar mensaje:', error)
      // Restaurar el mensaje si falla
      setMessageInput(messageText)
      alert('Error al enviar el mensaje. Por favor, intenta de nuevo.')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  // Determinar si es el último mensaje del grupo
  const isLastInGroup = (index: number) => {
    const currentMsg = displayMessages[index]
    if (currentMsg.type === 'date') return false

    const nextMsg = displayMessages[index + 1]
    return !nextMsg || nextMsg.type === 'date' || nextMsg.type !== currentMsg.type
  }

  return (
    <div className="screen-full flex flex-col bg-white overflow-hidden relative">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-3 sm:px-4 py-2.5 sm:py-3 flex items-center gap-3 flex-shrink-0 z-10">
        {/* Botón volver */}
        <button
          onClick={handleGoBack}
          className="flex-shrink-0 w-8 h-8 flex items-center justify-center"
          aria-label="Volver"
        >
          <svg
            className="w-5 h-5 text-gray-700"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Avatar y nombre */}
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className="relative flex-shrink-0 w-9 h-9">
            {otherUser?.imageUrl ? (
              <img
                src={otherUser.imageUrl}
                alt={otherUser.nombre || 'Usuario'}
                className="w-9 h-9 rounded-full object-cover border border-gray-200"
                onLoad={() => {
                  console.log('🖼️ Avatar del header cargado:', {
                    otherUserName: otherUser?.nombre,
                    otherUserImage: otherUser?.imageUrl,
                  })
                }}
                onError={(e) => {
                  console.error('❌ Error al cargar avatar del header:', otherUser?.imageUrl)
                  const target = e.target as HTMLImageElement
                  target.style.display = 'none'
                  const parent = target.parentElement
                  if (parent) {
                    parent.innerHTML = `
                      <div class="w-9 h-9 rounded-full bg-gradient-to-br from-secondary-medium/20 via-primary/10 to-secondary-medium/20 flex items-center justify-center">
                        <span class="text-primary text-xs font-semibold">${(otherUser?.nombre || 'U').charAt(0).toUpperCase()}</span>
                      </div>
                    `
                  }
                }}
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-secondary-medium/20 via-primary/10 to-secondary-medium/20 flex items-center justify-center border border-gray-200">
                <span className="text-primary text-xs font-semibold">
                  {otherUser?.nombre ? otherUser.nombre.charAt(0).toUpperCase() : 'U'}
                </span>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-semibold text-gray-900 truncate">
              {loading ? 'Cargando...' : otherUser?.nombre || 'Usuario'}
            </h1>
          </div>
        </div>

      </div>

      {/* Área de mensajes con scroll */}
      <div className="flex-1 overflow-y-auto px-4 py-4 min-h-0 pb-20">
        <div className="max-w-md mx-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-gray-500">Cargando mensajes...</div>
            </div>
          ) : displayMessages.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <div className="text-gray-500 text-center">
                <p>No hay mensajes aún</p>
                <p className="text-sm mt-2">Envía el primer mensaje para comenzar la conversación</p>
              </div>
            </div>
          ) : (
            <>
              {displayMessages.map((message, index) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isLastInGroup={isLastInGroup(index)}
                />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </div>

      {/* Input de mensaje fijo en la parte inferior */}
      <div
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-3 sm:px-4 py-3 flex items-center gap-2 z-20"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        {/* Campo de texto */}
        <input
          type="text"
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={`Mensaje ${otherUser?.nombre || 'usuario'}...`}
          className="flex-1 px-4 py-2.5 bg-gray-100 rounded-full text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:bg-white transition-colors"
          disabled={loading || !chat}
        />

        {/* Botón enviar */}
        <button
          onClick={handleSendMessage}
          disabled={!messageInput.trim() || loading || !chat}
          className="flex-shrink-0 w-9 h-9 rounded-full bg-primary flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Enviar"
        >
          <svg
            className="w-5 h-5 text-white transform rotate-90"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            style={{ transformOrigin: 'center' }}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}
