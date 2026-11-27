const RIM_OFFSETS = [-0.78, -0.52, -0.26, 0, 0.26, 0.52, 0.78]

export default function SpinningLogo({
  size = 'medium',
  className = '',
  alt = 'AquaSwift — Pure Water. Right on Time.',
  decorative = false,
}) {
  const validSize = size === 'small' || size === 'large' ? size : 'medium'

  return (
    <span
      className={`spinning-logo spinning-logo--${validSize} ${className}`.trim()}
      aria-hidden={decorative ? 'true' : undefined}
    >
      <span className="spinning-logo__shadow" aria-hidden="true" />
      <span className="spinning-logo__coin">
        {RIM_OFFSETS.map((offset, index) => (
          <span
            key={index}
            className="spinning-logo__rim"
            style={{ '--rim-offset': offset }}
            aria-hidden="true"
          />
        ))}
        <span className="spinning-logo__face spinning-logo__face--front">
          <img
            src="/aquaswift-logo.png"
            alt={decorative ? '' : alt}
            className="spinning-logo__img"
            draggable={false}
          />
          <span className="spinning-logo__specular" aria-hidden="true" />
        </span>
        <span className="spinning-logo__face spinning-logo__face--back" aria-hidden="true">
          <img
            src="/aquaswift-logo.png"
            alt=""
            className="spinning-logo__img"
            draggable={false}
          />
          <span className="spinning-logo__specular spinning-logo__specular--back" />
        </span>
      </span>
    </span>
  )
}
