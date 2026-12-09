import { portfolio as p, assetUrl } from '../config/portfolio'
import { Ridge } from '../components/Mark'
export const cardSize = { width: 320, height: 416 }
export function Face({ dark = false }: { dark?: boolean }) {
  const ink = dark ? '#121310' : '#242520'
  const paper = dark ? '#d4d5c9' : '#f7f6ef'
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 416"
      width="320"
      height="416"
      aria-hidden="true"
    >
      <defs>
        <mask id="id-slot">
          <rect width="320" height="416" fill="white" />
          <rect x="136" y="12" width="48" height="7" rx="3.5" fill="black" />
        </mask>
      </defs>
      <rect mask="url(#id-slot)" width="320" height="416" rx="12" fill={paper} />
      <rect
        x="1"
        y="1"
        width="318"
        height="414"
        rx="12"
        fill="none"
        stroke="#77786e"
        strokeWidth="2"
      />
      <rect x="136" y="12" width="48" height="7" rx="3.5" fill="none" stroke="#84857c" strokeWidth="1.5" />
      <g fill={ink} fontFamily="monospace" fontSize="11" letterSpacing="1">
        <text x="20" y="48">
          {p.card.label.toUpperCase()}
        </text>
        <text x="300" y="48" textAnchor="end">
          ID
        </text>
      </g>
      <rect x="18" y="61" width="284" height="165" fill={ink} />
      {p.card.variant === 'retro' && (
        <g fill={paper}>
          <text x="28" y="82" fontFamily="monospace" fontSize="10">
            ACCESS PASS
          </text>
          <path d="M231 69h4l-5 12h-4zm9 0h4l-5 12h-4zm9 0h4l-5 12h-4zm9 0h4l-5 12h-4zm9 0h4l-5 12h-4z" />
        </g>
      )}
      {p.card.variant === 'retro' && p.card.photo ? (
        <image
          x="22"
          y="65"
          width="276"
          height="157"
          href={assetUrl(p.card.photo)}
          preserveAspectRatio="xMidYMid slice"
        />
      ) : (
        <g transform="translate(26 78) scale(.96)" color="#e4e5d9">
          <svg width="280" height="144">
            <Ridge />
          </svg>
        </g>
      )}
      <path
        d="M25 76v-8h8m254 0h8v8M25 211v8h8m254 0h8v-8"
        fill="none"
        stroke="#cccfc2"
      />
      <text
        x="18"
        y="275"
        fontFamily="Arial,sans-serif"
        fontWeight="bold"
        fontSize="44"
        letterSpacing="-2"
        fill={ink}
        textLength={p.name.length > 13 ? 284 : undefined}
        lengthAdjust="spacingAndGlyphs"
      >
        {p.name}
      </text>
      <text x="20" y="303" fontFamily="monospace" fontSize="15" fill={ink}>
        {p.card.role}
      </text>
      <path d="M19 324h282" stroke={ink} />
      <g fill={ink}>
        {Array.from({ length: 55 }, (_, i) => (
          <rect
            key={i}
            x={20 + i * 3.3}
            y="341"
            width={i % 5 === 0 ? 2.8 : i % 3 === 0 ? 2 : 1.2}
            height="33"
          />
        ))}
      </g>
      <text
        x="300"
        y="365"
        textAnchor="end"
        fontFamily="monospace"
        fontSize="15"
        fill={ink}
      >
        {p.card.code}
      </text>
      <text x="20" y="397" fontFamily="monospace" fontSize="10" fill={ink}>
        {p.card.field.toUpperCase()}
      </text>
    </svg>
  )
}
