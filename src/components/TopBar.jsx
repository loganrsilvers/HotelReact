import { LEVELS, NIGHTS } from '../levels/index.js'
import { rankFor, totalStars } from '../game/progress.js'

export default function TopBar({ game, onLevel, onShop, onSound, onReplay, onRestart }) {
  const stars = totalStars(game)
  return (
    <header className="top">
      <h1>Hotel React</h1>
      <nav aria-label="Levels">
        {NIGHTS.map((night, n) => (
          <section key={night}>
            <h2>{night}</h2>
            <ol>
              {LEVELS.slice(n * 4, n * 4 + 4).map(({ name }, k) => {
                const i = n * 4 + k
                const earned = game.stars[i] ?? 0
                return (
                  <li key={name}>
                    <button
                      type="button" className="key" title={i > game.unlocked ? 'Locked' : name} disabled={i > game.unlocked}
                      aria-current={i === game.level ? 'step' : undefined}
                      aria-label={`Level ${i + 1}: ${name}, ${earned} of 3 stars`} onClick={() => onLevel(i)}
                    >
                      {i + 1}
                      <Stars count={earned} />
                    </button>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </nav>
      <div className="purse">
        <span className="rank">{rankFor(stars)}<small>{stars} of 36 ★</small></span>
        <button type="button" className="shop-button" onClick={onShop}><b>${game.money}</b> Shop</button>
        <button type="button" onClick={onSound} aria-pressed={game.sound} aria-label="Sound" title={game.sound ? 'Sound is on' : 'Sound is off'}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 9 H8 L13 5 V19 L8 15 H4Z" fill="currentColor" strokeLinejoin="round" />
            <path d={game.sound ? 'M16.5 9 Q18.5 12 16.5 15 M19 6.5 Q23 12 19 17.5' : 'M17 9.5 L22 14.5 M22 9.5 L17 14.5'} />
          </svg>
        </button>
        {game.done[game.level] && <button type="button" onClick={onReplay} title="Play this level again from the start">Replay</button>}
        <button type="button" onClick={onRestart}>Start over</button>
      </div>
    </header>
  )
}

export function Stars({ count }) {
  return <span className="stars" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n <= count ? 'got' : ''}>★</i>)}</span>
}
