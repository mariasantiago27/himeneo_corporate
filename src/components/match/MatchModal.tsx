import React, { useEffect } from 'react'

interface MatchModalProps {
  isOpen: boolean
  onClose: () => void
  onSendMessage: () => void
  onContinueExploring: () => void
  user1Name?: string
  user1Image?: string
  user2Name?: string
  user2Image?: string
}

export const MatchModal: React.FC<MatchModalProps> = ({
  isOpen,
  onClose,
  onSendMessage,
  onContinueExploring,
  user1Name = 'Elena',
  user1Image = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
  user2Name = 'Mateo',
  user2Image = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
}) => {
  // Bloquear scroll del fondo cuando el modal está abierto
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
      onClick={onClose}
    >
      {/* Overlay con blur */}
      <div className="absolute inset-0 backdrop-blur-sm" />

      {/* Card del modal */}
      <div
        className="relative bg-white rounded-3xl p-6 max-w-sm w-full shadow-xl z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón de cerrar (X) */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Cerrar"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        {/* Contenido del modal */}
        <div className="flex flex-col items-center text-center">
          {/* Icono circular superior con flama */}
          <div className="w-20 h-20 rounded-full bg-pink-100 flex items-center justify-center mb-6">
            <svg
              className="w-10 h-10 text-primary"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z"
              />
            </svg>
          </div>

          {/* Texto */}
          <h2 className="text-3xl font-bold text-secondary-dark mb-3">
            ¡Himeneo hizo su magia!
          </h2>
          <p className="text-sm text-gray-600 mb-8 leading-relaxed">
            El amor está en el aire en esta boda.
            <br />
            ¿Por qué no rompes el hielo?
          </p>

          {/* Fotos de los invitados superpuestas */}
          <div className="relative mb-8 flex items-center justify-center">
            {/* Foto izquierda (inclinada a la izquierda) */}
            <div
              className="relative w-24 h-24 rounded-2xl overflow-hidden shadow-lg z-10"
              style={{ transform: 'rotate(-8deg)' }}
            >
              <img
                src={user1Image}
                alt={user1Name}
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
            </div>

            {/* Icono de corazón en círculo rosa (centro) */}
            <div className="relative z-20 mx-2 w-12 h-12 rounded-full bg-pink-200 flex items-center justify-center shadow-md">
              <svg
                className="w-6 h-6 text-primary"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>

            {/* Foto derecha (inclinada a la derecha) */}
            <div
              className="relative w-24 h-24 rounded-2xl overflow-hidden shadow-lg z-10"
              style={{ transform: 'rotate(8deg)' }}
            >
              <img
                src={user2Image}
                alt={user2Name}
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
            </div>
          </div>

          {/* CTA principal */}
          <button
            onClick={onSendMessage}
            className="w-full bg-primary text-white font-semibold py-4 px-6 rounded-full shadow-lg hover:bg-primary/90 active:scale-95 transition-all mb-4 flex items-center justify-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
              />
            </svg>
            Enviar mensaje
          </button>

          {/* Acción secundaria */}
          <button
            onClick={onContinueExploring}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            Seguir explorando
          </button>
        </div>
      </div>
    </div>
  )
}
