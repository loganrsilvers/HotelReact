import { useEffect, useState } from 'react'
import Modal from './Modal.jsx'
import { LEVELS } from '../levels/index.js'
import { POWERS } from '../levels/Rush.jsx'
import { play } from '../game/sound.js'

const COLORS = ['#f0c34e', '#c8453b', '#7fb58c', '#86aeda', '#e79aa6']

export default function Win({ win, onNext, onReplay, onClose }) {
  const { name, teaches, power } = LEVELS[win.level]
  const next = LEVELS[win.level + 1]
  const [confetti] = useState(() => Array.from({ length: 36 }, (_, i) => ({
    left: `${Math.random() * 100}%`, background: COLORS[i % 5], animationDelay: `${Math.random() * 0.6}s`, animationDuration: `${1.6 + Math.random()}s`,
  })))
  useEffect(() => play('win'), [])

  return (
    <Modal label="Level complete" className="win" onClose={onClose}>
      <div className="confetti" aria-hidden="true">{confetti.map((style, i) => <i key={i} style={style} />)}</div>
      <h2>{!next ? 'You run the best hotel in town' : name}</h2>
      <p className="big-stars" role="img" aria-label={`${win.stars} of 3 stars`}>
        {[1, 2, 3].map((n) => <span key={n} className={n <= win.stars ? 'got' : ''} style={{ animationDelay: `${n * 0.18}s` }}>★</span>)}
      </p>
      {win.pay + win.earned > 0 && <p className="pay">+${win.pay + win.earned}</p>}
      {win.stars < 3 && <p>{teaches ? 'Finish it without hints for all three stars.' : 'Fewer walkouts means more stars.'}</p>}
      {win.promoted && <p className="note"><strong>You’ve been promoted to {win.promoted}.</strong></p>}
      {power && win.first && <p className="note"><strong>New rush power: {POWERS[power][0]}.</strong> {POWERS[power][1]}</p>}
      {!next && <p>That’s components, props, state, events, conditions, lists, effects and context. You know enough React to build something of your own.</p>}
      <div className="actions">
        {next ? <button type="button" className="main" onClick={onNext}>Next: {next.name}</button> : <button type="button" className="main" onClick={onClose}>Back to the hotel</button>}
        {win.stars < 3 && teaches && <button type="button" className="next" onClick={onReplay}>Try again</button>}
        {next && <button type="button" className="quiet" onClick={onClose}>Stay here</button>}
      </div>
    </Modal>
  )
}
