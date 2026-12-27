// Things from the shop. Each is one small drawing, placed on the hotel by its class in styles.css.
const DRAWINGS = {
  palm: { box: '0 0 60 96', art: (
    <>
      <path d="M30 70 Q26 46 31 26" fill="none" stroke="#7b4a2c" strokeWidth="5" strokeLinecap="round" />
      <path d="M31 27 Q12 10 3 30 Q17 20 31 27 Q22 6 40 3 Q32 14 31 27 Q46 8 58 25 Q43 19 31 27 Q52 24 54 44 Q43 29 31 27 Q12 26 9 48 Q18 30 31 27" fill="#2f8f5b" />
      <path d="M15 68 H45 L40 95 H20Z" fill="#c8453b" /><path d="M13 66 H47 V73 H13Z" fill="#ad3830" />
    </>
  ) },
  flag: { box: '0 0 60 80', art: (
    <>
      <path d="M8 80 V4" stroke="#f3f5fa" strokeWidth="4" strokeLinecap="round" />
      <path className="wave" d="M10 6 Q24 0 36 7 T58 8 V34 Q46 40 34 33 T10 34Z" fill="#f0c34e" />
      <circle cx="33" cy="20" r="6" fill="#1d2446" />
    </>
  ) },
  lights: { box: '0 0 600 26', art: (
    <>
      <path d="M0 4 Q50 26 100 4 Q150 26 200 4 Q250 26 300 4 Q350 26 400 4 Q450 26 500 4 Q550 26 600 4" fill="none" stroke="#1d2446" strokeWidth="2" />
      {Array.from({ length: 24 }, (_, i) => {
        const x = 12.5 + i * 25
        const t = (x % 100) / 100
        return <circle key={i} className="bulb" style={{ animationDelay: `${(i % 4) * 0.4}s` }} cx={x} cy={7 + 44 * t * (1 - t)} r="5" fill={['#f0c34e', '#e79aa6', '#86aeda', '#7fb58c'][i % 4]} />
      })}
    </>
  ) },
  chimney: { box: '0 0 60 100', art: (
    <>
      {[0, 1, 2].map((i) => <circle key={i} className="smoke" style={{ animationDelay: `${i * 1.3}s` }} cx="30" cy="40" r="8" fill="#dfe5f3" />)}
      <path d="M12 48 H48 V100 H12Z" fill="#8f5530" /><path d="M8 42 H52 V52 H8Z" fill="#6b3d22" />
      <path d="M12 64 H48 M12 78 H48 M30 52 V64 M20 64 V78 M40 64 V78 M30 78 V92" stroke="#6b3d22" strokeWidth="2" />
    </>
  ) },
  tipjar: { box: '0 0 30 34', art: (
    <>
      <path d="M5 8 H25 V29 Q25 33 21 33 H9 Q5 33 5 29Z" fill="#dff1f5" stroke="#7fa7b5" strokeWidth="1.5" />
      <path d="M6 20 H24 V29 Q24 32 21 32 H9 Q6 32 6 29Z" fill="#e0a526" /><path d="M10 4 L19 2 L20 16 L11 17Z" fill="#7fb58c" />
    </>
  ) },
  sofa: { box: '0 0 150 60', art: (
    <>
      <rect x="14" y="4" width="122" height="40" rx="12" fill="#2a6f78" /><rect x="2" y="20" width="24" height="32" rx="9" fill="#235d65" />
      <rect x="124" y="20" width="24" height="32" rx="9" fill="#235d65" /><rect x="24" y="30" width="102" height="20" rx="5" fill="#348893" />
      <path d="M75 8 V48" stroke="#235d65" strokeWidth="2" /><path d="M16 52 V60 M134 52 V60" stroke="#4a2b20" strokeWidth="6" />
    </>
  ) },
  cat: { box: '0 0 70 50', art: (
    <>
      <path className="tail" d="M12 44 Q-2 34 8 18" fill="none" stroke="#1d2446" strokeWidth="6" strokeLinecap="round" />
      <path d="M8 49 Q8 24 34 24 Q50 24 54 49Z" fill="#1d2446" /><circle cx="50" cy="24" r="13" fill="#1d2446" />
      <path d="M39 18 L40 4 L49 13Z M52 13 L61 4 L62 19Z" fill="#1d2446" /><circle cx="46" cy="23" r="2.4" fill="#f0c34e" /><circle cx="55" cy="23" r="2.4" fill="#f0c34e" />
    </>
  ) },
  balloon: { box: '0 0 80 116', art: (
    <>
      <path d="M40 2 C64 2 78 20 78 40 C78 60 58 72 52 86 H28 C22 72 2 60 2 40 C2 20 16 2 40 2Z" fill="#f0c34e" />
      <path d="M40 2 C28 14 24 30 25 46 C26 62 34 74 36 86 H44 C46 74 54 62 55 46 C56 30 52 14 40 2Z" fill="#c8453b" />
      <path d="M30 86 L33 98 M50 86 L47 98" stroke="#1d2446" strokeWidth="1.5" /><rect x="30" y="98" width="20" height="16" rx="3" fill="#8f5530" />
    </>
  ) },
}

export default function Decor({ id, shelf }) {
  const { box, art } = DRAWINGS[id]
  return <svg className={`decor decor-${id}`} viewBox={box} preserveAspectRatio={id !== 'lights' ? undefined : shelf ? 'xMidYMid slice' : 'none'} aria-hidden="true">{art}</svg>
}
