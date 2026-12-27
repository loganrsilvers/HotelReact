import { memo, useEffect, useId, useRef } from 'react'
import { PegHead } from './PegGuest.jsx'

const PAPER = {
  rose: ['#e79aa6', '#dc8593'],
  green: ['#7fb58c', '#6ca47b'],
  blue: ['#86aeda', '#729dcc'],
  gold: ['#e8c25f', '#dcb24a'],
  plain: ['#c9cbd8', '#bdc0d0'],
}

/*
  Room is wrapped in memo, so it only re-renders when one of its own props
  changes. The effect below has no dependency array, so it runs after every
  render. Together they make the flash honest: a room lights up exactly when
  React re-renders it, and never otherwise.
*/
function Room({ id, number, wallpaper, status = 'vacant', look = 0, refusedAt = null, onPick }) {
  const flash = useRef(null)
  const button = useRef(null)
  const pattern = useId()

  useEffect(() => {
    flash.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' })
  })

  useEffect(() => {
    if (refusedAt === null || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    button.current.animate(
      [0, -5, 5, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 260 },
    )
  }, [refusedAt])

  const [base, stripe] = PAPER[wallpaper] ?? PAPER.plain
  const label = number === undefined ? '?' : String(number).slice(0, 4)
  const Tag = onPick ? 'button' : 'div'

  return (
    <Tag
      ref={button}
      className={`room room-${status}`}
      {...(onPick
        ? { type: 'button', onClick: () => onPick(id), 'aria-label': `Room ${label}, ${status}` }
        : { role: 'img', 'aria-label': `Room ${label}` })}
    >
      <svg viewBox="0 0 260 112" aria-hidden="true">
        <defs>
          <pattern id={pattern} width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill={base} />
            <rect width="6" height="16" fill={stripe} />
          </pattern>
        </defs>
        <rect width="260" height="92" fill={`url(#${pattern})`} />
        <rect y="92" width="260" height="20" fill="#a8683d" />
        <path d="M0 98 H260 M0 105 H260" stroke="#8f5530" />
        <rect y="87" width="260" height="5" fill="#f3f5fa" />

        {/* window */}
        <rect x="92" y="16" width="38" height="44" rx="2" fill="#f3f5fa" />
        <rect x="96" y="20" width="30" height="36" fill="#27325f" />
        <circle cx="117" cy="29" r="4" fill="#f4e3a1" />
        <path d="M111 20 V56 M96 38 H126" stroke="#f3f5fa" strokeWidth="2.5" />

        {/* bed */}
        <rect x="236" y="46" width="8" height="54" rx="2" fill="#6b3d22" />
        <rect x="150" y="66" width="6" height="34" rx="2" fill="#6b3d22" />
        <rect x="154" y="78" width="84" height="16" fill="#f3f5fa" />
        <rect x="154" y="90" width="84" height="6" fill="#6b3d22" />
        {status === 'dirty' ? (
          <>
            <path d="M154 80 Q160 62 174 74 Q184 58 196 76 L204 100 L160 104Z" fill="#c8453b" />
            <rect x="196" y="97" width="24" height="9" rx="3" fill="#dfe3f0" transform="rotate(-14 208 101)" />
            <path d="M66 100 l10 -5 l6 3 l-2 6 l-12 2z" fill="#e0a526" />
            <path d="M92 104 q3 -9 8 -3 l9 2 v3z" fill="#4b6cc1" />
            <circle cx="126" cy="103" r="4" fill="#dfe3f0" />
          </>
        ) : (
          <>
            <rect x="214" y="69" width="22" height="10" rx="4" fill="#dfe3f0" />
            {status === 'occupied' && (
              <g transform="translate(222 66) rotate(80)">
                <PegHead look={look ?? 0} />
              </g>
            )}
            <path
              d={status === 'occupied' ? 'M154 92 V78 Q182 58 212 74 V92Z' : 'M154 92 V76 H208 V92Z'}
              fill="#c8453b"
            />
          </>
        )}

        {/* nightstand and lamp */}
        <rect x="136" y="80" width="12" height="18" fill="#7b4a2c" />
        <rect x="141" y="68" width="2.5" height="12" fill="#4a2b20" />
        <path d="M135 70 L138 57 H146 L149 70Z" fill={status === 'vacant' ? '#8f93a8' : '#ffe7a0'} />

        {/* lights are off when nobody is home */}
        {status === 'vacant' && <rect width="260" height="112" fill="#1d2446" opacity=".34" />}
        {status !== 'vacant' && <circle cx="142" cy="66" r="44" fill="#ffe7a0" opacity=".28" />}

        {/* door */}
        <rect x="14" y="18" width="50" height="76" fill="#f3f5fa" />
        <rect x="18" y="22" width="42" height="72" fill="#2a6f78" />
        <circle cx="54" cy="66" r="2.6" fill="#e0a526" />
        <rect x="23" y="28" width="32" height="15" rx="2" fill="#f0c34e" />
        <text x="39" y="39.5" textAnchor="middle" className="plaque">{label}</text>
        {status === 'occupied' && (
          <text x="190" y="42" className="snore" aria-hidden="true">z z z</text>
        )}
      </svg>
      <span className="sign" aria-hidden="true">{status}</span>
      <span className="flash" ref={flash} />
    </Tag>
  )
}

export default memo(Room)
