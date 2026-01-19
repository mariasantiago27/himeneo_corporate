import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  query,
  where,
  getDocs,
  Timestamp,
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { db, storage } from './config'
import { User } from '../../types'

/**
 * Crea un nuevo usuario en Firestore
 */
export const createUser = async (
  userId: string,
  userData: Omit<User, 'id' | 'createdAt'>
): Promise<void> => {
  const userRef = doc(db, 'users', userId)
  await setDoc(userRef, {
    ...userData,
    createdAt: Timestamp.now(),
  })
}

/**
 * Obtiene los datos de un usuario por su ID
 */
export const getUserData = async (userId: string): Promise<User | null> => {
  const userRef = doc(db, 'users', userId)
  const userSnap = await getDoc(userRef)
  
  if (userSnap.exists()) {
    const data = userSnap.data()
    return {
      id: userSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate() || new Date(),
    } as User
  }
  return null
}

/**
 * Actualiza los datos de un usuario
 */
export const updateUserData = async (
  userId: string,
  updates: Partial<Omit<User, 'id' | 'createdAt'>>
): Promise<void> => {
  const userRef = doc(db, 'users', userId)
  await updateDoc(userRef, updates)
}

/**
 * Sube una imagen de perfil del usuario
 */
export const uploadUserImage = async (userId: string, file: File): Promise<string> => {
  const storageRef = ref(storage, `users/${userId}/${Date.now()}_${file.name}`)
  await uploadBytes(storageRef, file)
  return await getDownloadURL(storageRef)
}

/**
 * Obtiene todos los usuarios de una boda específica
 */
export const getUsersByWedding = async (weddingId: string): Promise<User[]> => {
  const q = query(collection(db, 'users'), where('weddingId', '==', weddingId))
  const querySnapshot = await getDocs(q)
  
  return querySnapshot.docs.map((doc) => {
    const data = doc.data()
    return {
      id: doc.id,
      ...data,
      createdAt: data.createdAt?.toDate() || new Date(),
    } as User
  })
}

/**
 * Obtiene usuarios que aún no han sido vistos por el usuario actual
 * (no han recibido swipe del usuario)
 * Filtra por preferencias de género
 */
export const getUnseenUsers = async (
  currentUserId: string,
  weddingId: string,
  currentUserData: User
): Promise<User[]> => {
  // Obtener todos los swipes del usuario actual
  const swipesQuery = query(
    collection(db, 'swipes'),
    where('fromUserId', '==', currentUserId),
    where('weddingId', '==', weddingId)
  )
  const swipesSnapshot = await getDocs(swipesQuery)
  const seenUserIds = new Set(swipesSnapshot.docs.map((doc) => doc.data().toUserId))

  // Obtener todos los usuarios de la boda
  const allUsers = await getUsersByWedding(weddingId)
  
  console.log('🔍 Debug getUnseenUsers:', {
    currentUserId,
    weddingId,
    totalUsers: allUsers.length,
    seenUserIds: Array.from(seenUserIds),
    currentUserData: {
      genero: currentUserData.genero,
      interesadoEn: currentUserData.interesadoEn,
    },
  })

  // Filtrar usuarios:
  // 1. Que no sean el usuario actual
  // 2. Que no hayan sido vistos ya
  // 3. Que sean del género que le interesa al usuario actual (puede ser múltiple)
  // 4. Que el otro usuario también esté interesado en el género del usuario actual (match bidireccional)
  const filtered = allUsers.filter((user) => {
    // No mostrar el usuario actual
    if (user.id === currentUserId) {
      console.log(`❌ Filtrado: ${user.nombre} - Es el usuario actual`)
      return false
    }
    
    // No mostrar usuarios ya vistos
    if (seenUserIds.has(user.id)) {
      console.log(`❌ Filtrado: ${user.nombre} - Ya visto`)
      return false
    }
    
    // Convertir interesadoEn a array si es string (compatibilidad con datos antiguos)
    const currentUserInterests = Array.isArray(currentUserData.interesadoEn)
      ? currentUserData.interesadoEn
      : [currentUserData.interesadoEn]
    const otherUserInterests = Array.isArray(user.interesadoEn)
      ? user.interesadoEn
      : [user.interesadoEn]
    
    console.log(`🔍 Evaluando ${user.nombre}:`, {
      genero: user.genero,
      interesadoEn: user.interesadoEn,
      currentUserInterests,
      otherUserInterests,
    })
    
    // Filtrar por género: el usuario debe ser del género que le interesa al usuario actual
    // interesadoEn usa plural ('hombres', 'mujeres'), genero usa singular ('hombre', 'mujer')
    const userGenderPlural = user.genero === 'hombre' ? 'hombres' : 'mujeres'
    const currentUserGenderPlural = currentUserData.genero === 'hombre' ? 'hombres' : 'mujeres'
    
    const isInterestedGender = currentUserInterests.includes(userGenderPlural)
    
    // También verificar que el otro usuario esté interesado en el género del usuario actual
    const otherUserInterested = otherUserInterests.includes(currentUserGenderPlural)
    
    const shouldShow = isInterestedGender && otherUserInterested
    
    if (!shouldShow) {
      console.log(`❌ Filtrado: ${user.nombre} - No compatible:`, {
        isInterestedGender,
        otherUserInterested,
      })
    } else {
      console.log(`✅ Mostrar: ${user.nombre}`)
    }
    
    return shouldShow
  })
  
  console.log(`📊 Resultado: ${filtered.length} usuarios no vistos`)
  
  return filtered
}

/**
 * Obtiene todos los usuarios compatibles sin filtrar por swipes
 * Útil para "volver a empezar" o modo de prueba
 */
export const getAllCompatibleUsers = async (
  currentUserId: string,
  weddingId: string,
  currentUserData: User
): Promise<User[]> => {
  // Obtener todos los usuarios de la boda
  const allUsers = await getUsersByWedding(weddingId)

  // Filtrar solo por preferencias de género (sin filtrar por swipes)
  return allUsers.filter((user) => {
    // No mostrar el usuario actual
    if (user.id === currentUserId) return false
    
    // Convertir interesadoEn a array si es string (compatibilidad con datos antiguos)
    const currentUserInterests = Array.isArray(currentUserData.interesadoEn)
      ? currentUserData.interesadoEn
      : [currentUserData.interesadoEn]
    const otherUserInterests = Array.isArray(user.interesadoEn)
      ? user.interesadoEn
      : [user.interesadoEn]
    
    // Filtrar por género: el usuario debe ser del género que le interesa al usuario actual
    // interesadoEn usa plural ('hombres', 'mujeres'), genero usa singular ('hombre', 'mujer')
    const userGenderPlural = user.genero === 'hombre' ? 'hombres' : 'mujeres'
    const currentUserGenderPlural = currentUserData.genero === 'hombre' ? 'hombres' : 'mujeres'
    
    const isInterestedGender = currentUserInterests.includes(userGenderPlural)
    
    // También verificar que el otro usuario esté interesado en el género del usuario actual
    const otherUserInterested = otherUserInterests.includes(currentUserGenderPlural)
    
    return isInterestedGender && otherUserInterested
  })
}
