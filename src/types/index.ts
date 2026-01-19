// Tipos principales de la aplicación Himeneo

// Usuario/Soltero
export interface User {
  id: string
  email: string
  nombre: string
  apellido: string
  edad: number
  genero: 'hombre' | 'mujer'
  interesadoEn: ('hombres' | 'mujeres')[] // Array para permitir múltiples selecciones
  apodo?: string
  mesa?: string
  descripcion?: string
  imageUrl?: string
  instagram?: string
  createdAt: Date
  weddingId: string // ID de la boda (para multi-boda)
}

// Boda
export interface Wedding {
  id: string
  coupleNames: string
  location: string
  date: Date
  createdAt: Date
}

// Match (cuando dos usuarios se dan like mutuamente)
export interface Match {
  id: string
  user1Id: string
  user2Id: string
  weddingId: string
  createdAt: Date
  // Estado del match
  user1Liked: boolean
  user2Liked: boolean
  isMatched: boolean // true cuando ambos se dieron like
}

// Mensaje
export interface Message {
  id: string
  chatId: string
  senderId: string
  text: string
  createdAt: Date
  read: boolean
}

// Chat
export interface Chat {
  id: string
  matchId: string
  participants: string[] // [user1Id, user2Id]
  lastMessage?: Message
  lastMessageAt?: Date
  unreadCount: number
}

// Like/Swipe
export interface Swipe {
  id: string
  fromUserId: string
  toUserId: string
  weddingId: string
  type: 'like' | 'reject'
  createdAt: Date
}
