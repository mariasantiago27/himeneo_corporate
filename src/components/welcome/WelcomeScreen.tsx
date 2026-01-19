import { useNavigate } from 'react-router-dom'

export const WelcomeScreen = () => {
  const navigate = useNavigate()

  const handleStart = () => {
    // Navegar a la pantalla de Match Discovery
    navigate('/match-discovery')
  }

  return (
    <div className="screen-full flex flex-col bg-white overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-center px-4 py-3 bg-primary border-b border-primary/80">
        <img
          src="/logo.png"
          alt="Himeneo"
          className="h-20 w-auto object-contain max-w-[80vw]"
          onError={(e) => {
            console.error('Error loading logo:', e)
            const target = e.target as HTMLImageElement
            target.style.display = 'none'
          }}
          onLoad={() => {
            console.log('Logo loaded successfully in Welcome')
          }}
        />
      </div>

      {/* Contenido con scroll */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-md mx-auto px-5 py-6 space-y-6">
          {/* Título principal */}
          <h2 className="text-3xl font-bold text-secondary-dark text-center leading-tight pt-4">
            El amor también es para los invitados
          </h2>

          {/* Texto descriptivo */}
          <p className="text-base text-secondary-dark text-center leading-relaxed px-2">
            Descubre quiénes están solteros en la boda y conecta con personas increíbles durante la
            celebración.
          </p>

          {/* Sección de pasos/features */}
          <div className="space-y-5 pt-4">
            {/* Descubre */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <svg
                  className="w-7 h-7 text-primary flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    fillRule="evenodd"
                    d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-secondary-dark mb-1.5">Descubre</h3>
                <p className="text-base text-secondary-medium leading-relaxed">
                  Explora el catálogo de solteros.
                </p>
              </div>
            </div>

            {/* Conecta */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <svg
                  className="w-7 h-7 text-primary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-secondary-dark mb-1.5">Conecta</h3>
                <p className="text-base text-secondary-medium leading-relaxed">
                  Si el interés es mutuo, ¡hay un match!
                </p>
              </div>
            </div>

            {/* Chatea */}
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <svg
                  className="w-7 h-7 text-primary"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-secondary-dark mb-1.5">Chatea</h3>
                <p className="text-base text-secondary-medium leading-relaxed">
                  Empieza una conversación y conócete hoy mismo.
                </p>
              </div>
            </div>
          </div>

          {/* Botón CTA */}
          <div className="pt-6 pb-8">
            <button
              onClick={handleStart}
              className="w-full py-4 bg-primary text-white text-lg font-semibold rounded-xl uppercase tracking-wide hover:bg-primary/90 active:bg-primary/95 transition-colors shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
            >
              Empezar
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
