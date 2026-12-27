// Guests are wooden peg dolls: one body, six paint jobs.
const LOOKS = [
  { coat: '#d9483b', hair: '#4a2b20', skin: '#e9b98c' },
  { coat: '#3f8f63', hair: '#d8d3cc', skin: '#d79a6b' },
  { coat: '#e0a526', hair: '#1f1b2e', skin: '#8d5a3b' },
  { coat: '#4b6cc1', hair: '#b5582a', skin: '#f0cba6' },
  { coat: '#8a4c8f', hair: '#2b2233', skin: '#b67a50' },
  { coat: '#2a8c94', hair: '#e2b84d', skin: '#f0cba6' },
]

export function PegHead({ look }) {
  const c = LOOKS[look]
  return (
    <g>
      <circle r="11" fill={c.skin} />
      <path d="M-11.5 -1 A11.5 11.5 0 0 1 11.5 -1 Q4 -6 -2 -4 Q-7 -3 -11.5 -1Z" fill={c.hair} />
    </g>
  )
}

export default function PegGuest({ look }) {
  const c = LOOKS[look]
  return (
    <svg className="peg" viewBox="0 0 44 66" aria-hidden="true">
      <path d="M8 64 V40 Q8 25 22 25 Q36 25 36 40 V64Z" fill={c.coat} />
      <path d="M22 30 V64" stroke="#0003" strokeWidth="1.5" />
      <g transform="translate(22 16)">
        <PegHead look={look} />
        <circle cx="-4" cy="2" r="1.4" fill="#1d2446" />
        <circle cx="4" cy="2" r="1.4" fill="#1d2446" />
        <path d="M-3 6 Q0 8 3 6" fill="none" stroke="#1d2446" strokeWidth="1.2" strokeLinecap="round" />
      </g>
      <rect x="29" y="48" width="14" height="16" rx="2" fill="#7b4a2c" />
      <path d="M33 48 V45 H39 V48" fill="none" stroke="#7b4a2c" strokeWidth="2" />
    </svg>
  )
}
