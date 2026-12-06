interface BrandProps {
  size?: number
  showWordmark?: boolean
  subtitle?: string
  className?: string
  wordmarkClassName?: string
}

export function Brand({
  size = 32,
  showWordmark = true,
  subtitle,
  className = '',
  wordmarkClassName = '',
}: BrandProps) {
  return (
    <div className={`flex min-w-0 items-center gap-2 ${className}`}>
      <img
        src="/orbinex-logo.svg"
        width={size}
        height={size}
        alt={showWordmark ? '' : 'Orbinex'}
        aria-hidden={showWordmark ? true : undefined}
        className="shrink-0 rounded-lg"
      />
      {showWordmark && (
        <span className={`min-w-0 ${wordmarkClassName}`}>
          <span className="block truncate font-semibold leading-tight">Orbinex</span>
          {subtitle && <span className="block truncate text-xs leading-tight">{subtitle}</span>}
        </span>
      )}
    </div>
  )
}
