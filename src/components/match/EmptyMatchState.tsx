interface EmptyMatchStateProps {
  onReset: () => void
}

export const EmptyMatchState = ({ onReset }: EmptyMatchStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 min-h-[60vh]">
      {/* Imagen ilustrativa elegante */}
      <div className="w-48 h-48 sm:w-56 sm:h-56 mb-8 flex items-center justify-center">
        <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/10 via-primary/5 to-secondary-medium/10 flex items-center justify-center">
          <svg
            className="w-24 h-24 sm:w-28 sm:h-28 text-primary/40"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
        </div>
      </div>

      {/* Título */}
      <h2 className="text-3xl sm:text-4xl font-light text-secondary-dark text-center mb-4 tracking-wide">
        Esto es todo… por ahora
      </h2>

      {/* Subtítulo */}
      <p className="text-base sm:text-lg text-secondary-medium text-center mb-10 max-w-sm leading-relaxed">
        Has visto a todos los solteros de esta boda
      </p>

      {/* Botón primario */}
      <button
        onClick={onReset}
        className="px-8 py-3.5 bg-primary text-white text-sm sm:text-base font-semibold rounded-xl uppercase tracking-wide hover:bg-primary/90 active:bg-primary/95 transition-colors shadow-lg shadow-primary/20"
      >
        Volver a empezar
      </button>
    </div>
  )
}
