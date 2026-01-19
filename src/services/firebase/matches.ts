import {
  collection,
  doc,
  setDoc,
  query,
  where,
  getDocs,
  Timestamp,
  or,
  and,
} from 'firebase/firestore'
import { db } from './config'
import { Match, Swipe } from '../../types'

/**
 * Crea un swipe (like o reject)
 */
export const createSwipe = async (
  swipe: Omit<Swipe, 'id' | 'createdAt'>
): Promise<void> => {
  const swipeRef = doc(collection(db, 'swipes'))
  await setDoc(swipeRef, {
    ...swipe,
    createdAt: Timestamp.now(),
  })

  // Si es un like, verificar si hay match mutuo
  if (swipe.type === 'like') {
    await checkForMatch(swipe.fromUserId, swipe.toUserId, swipe.weddingId)
  }
}

/**
 * Verifica si hay un match mutuo entre dos usuarios
 */
const checkForMatch = async (
  user1Id: string,
  user2Id: string,
  weddingId: string
): Promise<void> => {
  try {
    console.log('🔍 Verificando match:', { user1Id, user2Id, weddingId })
    
    // Verificar si user2 ya le dio like a user1
    const existingSwipeQuery = query(
      collection(db, 'swipes'),
      where('fromUserId', '==', user2Id),
      where('toUserId', '==', user1Id),
      where('type', '==', 'like'),
      where('weddingId', '==', weddingId)
    )
    const existingSwipe = await getDocs(existingSwipeQuery)

    console.log('📊 Swipes encontrados:', existingSwipe.size)

    if (!existingSwipe.empty) {
      console.log('🎉 ¡Hay match potencial!')
      
      // ¡Hay match! Crear el documento de match
      // Verificar primero si ya existe un match
      const matchQuery = query(
        collection(db, 'matches'),
        and(
          where('weddingId', '==', weddingId),
          or(
            and(where('user1Id', '==', user1Id), where('user2Id', '==', user2Id)),
            and(where('user1Id', '==', user2Id), where('user2Id', '==', user1Id))
          )
        )
      )
      const existingMatch = await getDocs(matchQuery)

      console.log('📊 Matches existentes:', existingMatch.size)

      if (existingMatch.empty) {
        console.log('✨ Creando nuevo match...')
        const matchRef = doc(collection(db, 'matches'))
        await setDoc(matchRef, {
          user1Id,
          user2Id,
          weddingId,
          user1Liked: true,
          user2Liked: true,
          isMatched: true,
          createdAt: Timestamp.now(),
        })
        console.log('✅ Match creado exitosamente')
      } else {
        console.log('ℹ️ Match ya existe')
      }
    } else {
      console.log('ℹ️ No hay match aún (el otro usuario no ha dado like)')
    }
  } catch (error) {
    console.error('❌ Error en checkForMatch:', error)
    // No lanzar el error para que el swipe se complete aunque falle el check
  }
}

/**
 * Obtiene todos los matches de un usuario
 */
export const getMatches = async (userId: string): Promise<Match[]> => {
  const q = query(
    collection(db, 'matches'),
    and(
      or(where('user1Id', '==', userId), where('user2Id', '==', userId)),
      where('isMatched', '==', true)
    )
  )
  const querySnapshot = await getDocs(q)

  return querySnapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate() || new Date(),
    } as Match
  })
}

/**
 * Obtiene el otro usuario en un match
 */
export const getOtherUserInMatch = (match: Match, currentUserId: string): string => {
  return match.user1Id === currentUserId ? match.user2Id : match.user1Id
}
