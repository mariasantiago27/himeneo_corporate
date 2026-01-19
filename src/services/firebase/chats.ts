import {
  collection,
  doc,
  setDoc,
  getDoc,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  Timestamp,
  addDoc,
  onSnapshot,
  updateDoc,
} from 'firebase/firestore'
import { auth } from './config'
import { db } from './config'
import { Chat, Message, Match } from '../../types'

/**
 * Crea un chat a partir de un match
 */
export const createChat = async (match: Match): Promise<string> => {
  try {
    console.log('🔄 Creando chat para match:', match.id)
    
    // Verificar que el usuario esté autenticado
    const currentUser = auth.currentUser
    if (!currentUser) {
      throw new Error('Usuario no autenticado. Por favor, inicia sesión de nuevo.')
    }
    
    console.log('👤 Usuario autenticado:', currentUser.uid)
    console.log('📋 Datos del match:', {
      id: match.id,
      user1Id: match.user1Id,
      user2Id: match.user2Id,
      weddingId: match.weddingId,
    })
    
    // Verificar que el match tenga los campos necesarios
    if (!match.id || !match.user1Id || !match.user2Id) {
      throw new Error('El match no tiene todos los campos necesarios')
    }

    // Verificar que el usuario autenticado esté en el match
    if (currentUser.uid !== match.user1Id && currentUser.uid !== match.user2Id) {
      throw new Error('El usuario autenticado no está en este match')
    }

    // Verificar si ya existe un chat para este match
    try {
      const existingChatQuery = query(
        collection(db, 'chats'),
        where('matchId', '==', match.id)
      )
      const existingChat = await getDocs(existingChatQuery)

      if (!existingChat.empty) {
        console.log('ℹ️ Chat ya existe:', existingChat.docs[0].id)
        return existingChat.docs[0].id
      }
    } catch (queryError: any) {
      // Si la consulta falla por permisos, continuamos con la creación
      // (puede ser que no tengamos permisos para leer chats que no nos pertenecen)
      console.warn('⚠️ No se pudo verificar chat existente:', queryError.message)
    }

    // Crear nuevo chat
    const participants = [match.user1Id, match.user2Id]
    console.log('✨ Creando nuevo chat...', {
      matchId: match.id,
      participants,
      currentUserId: currentUser.uid,
      isInParticipants: participants.includes(currentUser.uid),
    })
    
    const chatRef = doc(collection(db, 'chats'))
    const chatData = {
      matchId: match.id,
      participants,
      unreadCount: 0,
      createdAt: Timestamp.now(),
    }
    
    console.log('📤 Enviando datos a Firestore:', chatData)
    
    await setDoc(chatRef, chatData)

    console.log('✅ Chat creado exitosamente:', chatRef.id)
    return chatRef.id
  } catch (error: any) {
    console.error('❌ Error al crear chat:', error)
    console.error('❌ Detalles completos:', {
      code: error.code,
      message: error.message,
      stack: error.stack,
      match: match ? {
        id: match.id,
        user1Id: match.user1Id,
        user2Id: match.user2Id,
      } : 'match es null/undefined',
      currentUser: auth.currentUser?.uid || 'no autenticado',
    })
    throw error
  }
}

/**
 * Obtiene un chat por su ID
 */
export const getChat = async (chatId: string): Promise<Chat | null> => {
  const chatRef = doc(db, 'chats', chatId)
  const chatSnap = await getDoc(chatRef)

  if (chatSnap.exists()) {
    const data = chatSnap.data()
    return {
      id: chatSnap.id,
      ...data,
      lastMessageAt: data.lastMessageAt?.toDate(),
      lastMessage: data.lastMessage
        ? {
            ...data.lastMessage,
            createdAt: data.lastMessage.createdAt?.toDate() || new Date(),
          }
        : undefined,
    } as Chat
  }
  return null
}

/**
 * Obtiene todos los chats de un usuario
 */
export const getUserChats = async (userId: string): Promise<Chat[]> => {
  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', userId)
  )
  const querySnapshot = await getDocs(q)

  return querySnapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      ...data,
      lastMessageAt: data.lastMessageAt?.toDate(),
      lastMessage: data.lastMessage
        ? {
            ...data.lastMessage,
            createdAt: data.lastMessage.createdAt?.toDate() || new Date(),
          }
        : undefined,
    } as Chat
  })
}

/**
 * Suscribe a los chats de un usuario en tiempo real
 */
export const subscribeToUserChats = (
  userId: string,
  callback: (chats: Chat[]) => void
): (() => void) => {
  // Intentar con orderBy primero, si falla usar fallback
  let unsubscribe: (() => void) | null = null

  try {
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', userId),
      orderBy('lastMessageAt', 'desc')
    )

    unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const chats = snapshot.docs.map((doc) => {
          const data = doc.data()
          return {
            id: doc.id,
            ...data,
            lastMessageAt: data.lastMessageAt?.toDate(),
            lastMessage: data.lastMessage
              ? {
                  ...data.lastMessage,
                  createdAt: data.lastMessage.createdAt?.toDate() || new Date(),
                }
              : undefined,
          } as Chat
        })
        // Ordenar manualmente por si acaso (por fecha de último mensaje, más reciente primero)
        chats.sort((a, b) => {
          const aDate = a.lastMessageAt?.getTime() || 0
          const bDate = b.lastMessageAt?.getTime() || 0
          return bDate - aDate
        })
        callback(chats)
      },
      (error) => {
        console.error('❌ Error en suscripción de chats:', error)
        // Si falla por índice, usar fallback sin orderBy
        if (error.code === 'failed-precondition' && unsubscribe) {
          console.warn('⚠️ Error de índice, usando consulta sin orderBy...')
          unsubscribe() // Desuscribirse de la consulta anterior
          
          const fallbackQ = query(
            collection(db, 'chats'),
            where('participants', 'array-contains', userId)
          )
          unsubscribe = onSnapshot(fallbackQ, (snapshot) => {
            const chats = snapshot.docs.map((doc) => {
              const data = doc.data()
              return {
                id: doc.id,
                ...data,
                lastMessageAt: data.lastMessageAt?.toDate(),
                lastMessage: data.lastMessage
                  ? {
                      ...data.lastMessage,
                      createdAt: data.lastMessage.createdAt?.toDate() || new Date(),
                    }
                  : undefined,
              } as Chat
            })
            // Ordenar manualmente
            chats.sort((a, b) => {
              const aDate = a.lastMessageAt?.getTime() || 0
              const bDate = b.lastMessageAt?.getTime() || 0
              return bDate - aDate
            })
            callback(chats)
          })
        }
      }
    )
  } catch (error) {
    console.error('❌ Error al crear suscripción:', error)
    // Fallback: consulta simple sin orderBy
    const fallbackQ = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', userId)
    )
    unsubscribe = onSnapshot(fallbackQ, (snapshot) => {
      const chats = snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          lastMessageAt: data.lastMessageAt?.toDate(),
          lastMessage: data.lastMessage
            ? {
                ...data.lastMessage,
                createdAt: data.lastMessage.createdAt?.toDate() || new Date(),
              }
            : undefined,
        } as Chat
      })
      // Ordenar manualmente
      chats.sort((a, b) => {
        const aDate = a.lastMessageAt?.getTime() || 0
        const bDate = b.lastMessageAt?.getTime() || 0
        return bDate - aDate
      })
      callback(chats)
    })
  }

  // Retornar función de unsubscribe
  return () => {
    if (unsubscribe) {
      unsubscribe()
    }
  }
}

/**
 * Envía un mensaje en un chat
 */
export const sendMessage = async (
  chatId: string,
  senderId: string,
  text: string
): Promise<string> => {
  // Crear el mensaje
  const messageRef = await addDoc(collection(db, 'messages'), {
    chatId,
    senderId,
    text,
    read: false,
    createdAt: Timestamp.now(),
  })

  // Actualizar el chat con el último mensaje
  const chatRef = doc(db, 'chats', chatId)
  const lastMessage = {
    id: messageRef.id,
    chatId,
    senderId,
    text,
    read: false,
    createdAt: Timestamp.now(),
  }

  await updateDoc(chatRef, {
    lastMessage,
    lastMessageAt: Timestamp.now(),
  })

  return messageRef.id
}

/**
 * Obtiene los mensajes de un chat
 */
export const getChatMessages = async (chatId: string): Promise<Message[]> => {
  try {
    console.log('🔄 Obteniendo mensajes para chat:', chatId)
    
    const q = query(
      collection(db, 'messages'),
      where('chatId', '==', chatId),
      orderBy('createdAt', 'asc')
    )
    
    console.log('📤 Ejecutando consulta de mensajes...')
    const querySnapshot = await getDocs(q)
    
    console.log('📊 Mensajes encontrados:', querySnapshot.size)
    
    const messages = querySnapshot.docs.map((doc) => {
      const data = doc.data()
      const message = {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
      } as Message
      console.log('📨 Mensaje:', message)
      return message
    })
    
    console.log('✅ Mensajes procesados:', messages.length)
    return messages
  } catch (error: any) {
    console.error('❌ Error al obtener mensajes:', error)
    console.error('❌ Detalles:', {
      code: error.code,
      message: error.message,
      chatId,
    })
    
    // Si el error es por falta de índice, intentar sin orderBy
    if (error.code === 'failed-precondition') {
      console.warn('⚠️ Error de índice, intentando sin orderBy...')
      try {
        const q = query(
          collection(db, 'messages'),
          where('chatId', '==', chatId)
        )
        const querySnapshot = await getDocs(q)
        const messages = querySnapshot.docs.map((doc) => {
          const data = doc.data()
          return {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
          } as Message
        })
        // Ordenar manualmente
        messages.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
        console.log('✅ Mensajes obtenidos sin orderBy:', messages.length)
        return messages
      } catch (fallbackError: any) {
        console.error('❌ Error en fallback:', fallbackError)
        throw fallbackError
      }
    }
    
    throw error
  }
}

/**
 * Suscribe a los mensajes de un chat en tiempo real
 */
export const subscribeToChatMessages = (
  chatId: string,
  callback: (messages: Message[]) => void
): (() => void) => {
  console.log('🔄 Creando suscripción a mensajes para chat:', chatId)
  
  try {
    const q = query(
      collection(db, 'messages'),
      where('chatId', '==', chatId),
      orderBy('createdAt', 'asc')
    )

    return onSnapshot(
      q,
      (snapshot) => {
        console.log('📨 Snapshot de mensajes recibido:', snapshot.size, 'mensajes')
        const messages = snapshot.docs.map((doc) => {
          const data = doc.data()
          const message = {
            id: doc.id,
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
          } as Message
          console.log('📨 Mensaje procesado:', { id: message.id, text: message.text, senderId: message.senderId })
          return message
        })
        console.log('✅ Mensajes procesados, llamando callback con', messages.length, 'mensajes')
        callback(messages)
      },
      (error) => {
        console.error('❌ Error en suscripción de mensajes:', error)
        // Si falla por índice, intentar sin orderBy
        if (error.code === 'failed-precondition') {
          console.warn('⚠️ Error de índice, usando consulta sin orderBy...')
          const fallbackQ = query(
            collection(db, 'messages'),
            where('chatId', '==', chatId)
          )
          return onSnapshot(fallbackQ, (snapshot) => {
            const messages = snapshot.docs.map((doc) => {
              const data = doc.data()
              return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate() || new Date(),
              } as Message
            })
            // Ordenar manualmente
            messages.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
            callback(messages)
          })
        }
      }
    )
  } catch (error) {
    console.error('❌ Error al crear suscripción de mensajes:', error)
    // Fallback sin orderBy
    const fallbackQ = query(
      collection(db, 'messages'),
      where('chatId', '==', chatId)
    )
    return onSnapshot(fallbackQ, (snapshot) => {
      const messages = snapshot.docs.map((doc) => {
        const data = doc.data()
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || new Date(),
        } as Message
      })
      // Ordenar manualmente
      messages.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      callback(messages)
    })
  }
}

/**
 * Marca mensajes como leídos
 */
export const markMessagesAsRead = async (chatId: string, userId: string): Promise<void> => {
  const q = query(
    collection(db, 'messages'),
    where('chatId', '==', chatId),
    where('senderId', '!=', userId),
    where('read', '==', false)
  )
  const querySnapshot = await getDocs(q)

  const updatePromises = querySnapshot.docs.map((doc) =>
    updateDoc(doc.ref, { read: true })
  )
  await Promise.all(updatePromises)

  // Actualizar contador de no leídos en el chat
  const chatRef = doc(db, 'chats', chatId)
  await updateDoc(chatRef, { unreadCount: 0 })
}

/**
 * Obtiene el chat asociado a un match
 */
export const getChatByMatch = async (matchId: string): Promise<Chat | null> => {
  const q = query(collection(db, 'chats'), where('matchId', '==', matchId))
  const querySnapshot = await getDocs(q)

  if (!querySnapshot.empty) {
    const doc = querySnapshot.docs[0]
    const data = doc.data()
    return {
      id: doc.id,
      ...data,
      lastMessageAt: data.lastMessageAt?.toDate(),
      lastMessage: data.lastMessage
        ? {
            ...data.lastMessage,
            createdAt: data.lastMessage.createdAt?.toDate() || new Date(),
          }
        : undefined,
    } as Chat
  }
  return null
}
