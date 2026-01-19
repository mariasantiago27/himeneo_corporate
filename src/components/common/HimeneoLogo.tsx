interface HimeneoLogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

export const HimeneoLogo = ({ className = '', size = 'xl' }: HimeneoLogoProps) => {
  const sizeClasses = {
    sm: 'h-32',
    md: 'h-48',
    lg: 'h-64',
    xl: 'h-80',
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img
        src="/logo.png"
        alt="Himeneo"
        className={`${sizeClasses[size]} w-auto object-contain max-w-[80vw]`}
        onError={(e) => {
          console.error('Error loading logo:', e)
          const target = e.target as HTMLImageElement
          target.style.display = 'none'
        }}
        onLoad={() => {
          console.log('Logo loaded successfully')
        }}
      />
    </div>
  )
}
