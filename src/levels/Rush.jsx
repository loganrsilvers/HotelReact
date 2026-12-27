import { useCallback, useEffect, useEffectEvent, useReducer } from 'react'
import Hotel from '../components/Hotel.jsx'
import { createRush, describeWish, NEED_SERVED, NIGHT_LENGTH, rushReducer, rushStars, streakBonus, suits } from '../game/rush.js'
import { play } from '../game/sound.js'

const TITLES = ['The rush', 'The second rush', 'The grand opening']
const INTROS = [
  'One minute, one line of guests, and the six rooms you wrote.',
  'Word got around. Tonight’s line is faster, and there are VIPs in it. But you’ve learned some tricks.',
  'Everyone in town wants a room. This is the busiest night yet, and you have every power you’ve earned.',
]
export const POWERS = {
  bell: ['Bell', 'Ring it once a night, and everyone in line waits longer.'],
  glow: ['Glowing rooms', 'Rooms that suit the chosen guest light up.'],
  tips: ['Luggage tips', 'Every check-in pays $5 more.'],
  match: ['Sharp front desk', 'If a room doesn’t suit the chosen guest, it goes to someone in line who wants it.'],
  early: ['Wake-up calls', 'Guests check out sooner, so rooms free up faster.'],
  clean: ['Full power', 'Once a night, clean every dirty room at once.'],
}

export default function Rush({ hotelRooms, shift, perks, owned, best, onFinish, onNext, passed, nextLabel }) {
  const setup = { rooms: hotelRooms, shift, perks, owned }
  const [night, dispatch] = useReducer(rushReducer, setup, createRush)
  const { phase, served, lost, cleaned, bellUsed, cleanUsed } = night
  const stars = rushStars(night)

  useEffect(() => {
    if (phase !== 'open') return
    let before = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      // Capped, so a background tab doesn't skip half the night.
      dispatch({ type: 'tick', dt: Math.min(0.5, (now - before) / 1000) })
      before = now
    }, 200)
    return () => clearInterval(timer)
  }, [phase])

  const finish = useEffectEvent(() => {
    if (stars) onFinish(stars, night.money)
    else play('leave')
  })
  useEffect(() => { if (phase === 'done') finish() }, [phase])

  useEffect(() => { if (served) play('coin') }, [served])
  useEffect(() => { if (lost) play('leave') }, [lost])
  useEffect(() => { if (cleaned) play('clean') }, [cleaned])
  useEffect(() => { if (bellUsed) play('bell') }, [bellUsed])

  const pick = useCallback((id) => dispatch({ type: 'room', id }), [])
  const select = useCallback((id) => dispatch({ type: 'select', id }), [])
  const open = () => dispatch({ type: 'restart', ...setup })

  const guests = phase === 'open'
    ? night.queue.map((g) => ({ ...g, says: g.vip ? `VIP: ${describeWish(g).toLowerCase()}` : describeWish(g), mood: g.patience / g.max }))
    : []
  const left = Math.max(0, Math.ceil(NIGHT_LENGTH - night.clock))
  const chosen = night.queue.find((g) => g.id === night.selected)
  const mine = Object.keys(POWERS).filter((p) => perks[p])

  const overlay = (i) => (
    <>
      {phase === 'open' && perks.glow && chosen && night.rooms[i].status === 'vacant' && suits(chosen, night.rooms[i]) && <span className="glow" />}
      {night.pops.map((p) => p.room === i && <span key={p.id} className="pop">{p.text}</span>)}
    </>
  )

  return (
    <>
      <Hotel
        rooms={night.rooms} guests={guests} selected={night.selected} onSelect={select} onPick={pick} refused={night.refused} overlay={overlay}
        onBell={phase === 'open' && perks.bell && !bellUsed ? () => dispatch({ type: 'bell' }) : undefined}
      />
      <div className="panel">
        <h2>{phase !== 'done' ? TITLES[shift] : stars ? (lost <= 1 ? 'The hotel held up' : 'You made it') : 'Too many empty rooms'}</h2>

        {phase === 'ready' && (
          <>
            <p>{INTROS[shift]}</p>
            <ul className="rules">
              <li>The guest with the gold label is next. Click a vacant room to check them in.</li>
              <li>Some want a certain number or wallpaper, and pay $60 instead of $40.</li>
              {shift > 0 && <li>VIPs wear crowns and pay $120, but they won’t wait long.</li>}
              <li>Click a dirty room to clean it, and click a guest to serve them first.</li>
              <li>Each check-in in a row pays $5 more. A walkout or a wrong room ends the streak.</li>
            </ul>
            <Powers list={mine} />
            <p className="note">
              Check in at least {NEED_SERVED} guests to finish the night.
              <br />★★★ if no more than 1 walks out, ★★ for up to 4.
              {best > 0 && <><br />Your best so far: {'★'.repeat(best)}</>}
            </p>
            <button type="button" className="main" onClick={open}>Open the doors</button>
          </>
        )}

        {phase !== 'ready' && (
          <>
            {phase === 'open' && <div className={`timer ${left <= 10 ? 'low' : ''}`}><i style={{ transform: `scaleX(${left / NIGHT_LENGTH})` }} /></div>}
            <dl className="score">
              {phase === 'open' && <div><dt>Seconds left</dt><dd>{left}</dd></div>}
              <div><dt>Earned</dt><dd>${night.money}</dd></div>
              <div><dt>Checked in</dt><dd>{served}</dd></div>
              <div><dt>Walked out</dt><dd>{lost}</dd></div>
              {phase === 'done' && <div><dt>Best streak</dt><dd>{night.bestStreak}</dd></div>}
            </dl>
          </>
        )}

        {phase === 'open' && (
          <>
            <p className={`streak ${night.streak > 1 ? 'hot' : ''}`}>
              {night.streak > 1 ? `${night.streak} in a row! Next one pays $${streakBonus(night.streak + 1)} extra.` : 'Check guests in back to back to start a streak.'}
            </p>
            <p className="message" role="status">{night.note || 'Doors are open.'}</p>
            {(perks.bell || perks.clean) && (
              <div className="actions">
                {perks.bell && <button type="button" className="next" disabled={bellUsed} onClick={() => dispatch({ type: 'bell' })}>{bellUsed ? 'Bell rung' : 'Ring the bell'}</button>}
                {perks.clean && <button type="button" className="next" disabled={cleanUsed} onClick={() => dispatch({ type: 'cleanAll' })}>{cleanUsed ? 'All cleaned' : 'Clean every room'}</button>}
              </div>
            )}
            <p>Every flash is one room re-rendering because its status changed.</p>
          </>
        )}

        {phase === 'done' && (
          <>
            <p>
              {stars
                ? `You checked in ${served} guests and banked $${night.money}.${lost > 1 ? ' Clean dirty rooms as soon as you see them and fewer guests will leave.' : ''}`
                : `You need at least ${NEED_SERVED} check-ins to finish the night, and you got ${served}. Keep an eye on the vacant rooms, and try again.`}
            </p>
            <div className="actions">
              <button type="button" className="main" onClick={open}>Play again</button>
              {passed && nextLabel && <button type="button" className="next" onClick={onNext}>{nextLabel}</button>}
            </div>
          </>
        )}
      </div>
    </>
  )
}

function Powers({ list }) {
  if (!list.length) return null
  return (
    <>
      <h3>Your powers</h3>
      <dl className="powers">
        {list.map((p) => <div key={p}><dt>{POWERS[p][0]}</dt><dd>{POWERS[p][1]}</dd></div>)}
      </dl>
    </>
  )
}
