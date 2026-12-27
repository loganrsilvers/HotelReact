import { useCallback, useContext, useEffect, useRef } from 'react'
import Decor from './Decor.jsx'
import { GameContext } from '../game/GameContext.js'
import Room from './Room.jsx'
import PegGuest from './PegGuest.jsx'
import { MAX_ROOMS } from '../game/parseRooms.js'

// The dollhouse. `guests` stand in the lobby; `onSelect` makes them clickable.
// `overlay(i)` draws on top of room i without re-rendering the room itself, so
// extras like floating money don't set off its flash. `line` replaces the guests.
export default function Hotel({ rooms, guests = [], selected, onSelect, onPick, refused, overlay, line, lobby, onBell, bellCue }) {
  const { owned } = useContext(GameContext)
  // Rooms are memoized, so they get one click handler that never changes.
  // Otherwise every room would flash whenever the level around them updates.
  const latestPick = useRef(onPick)
  useEffect(() => { latestPick.current = onPick })
  const pick = useCallback((id) => latestPick.current(id), [])
  const has = (id) => owned.includes(id) && <Decor id={id} />
  const empty = MAX_ROOMS - rooms.length

  return (
    <section className="hotel" aria-label="The hotel">
      {has('balloon')}
      <div className="roof">
        {has('chimney')}
        {has('flag')}
        {has('cat')}
        <svg viewBox="0 0 600 96" preserveAspectRatio="none" aria-hidden="true">
          <path d="M52 8 H548 L600 96 H0Z" fill="#c8453b" />
          <path d="M42 26 H558 M31 44 H569 M20 62 H580 M10 80 H590" stroke="#ad3830" strokeWidth="2" />
        </svg>
        {has('lights')}
      </div>

      <div className="floors">
        {rooms.map((room, i) => (
          <Room
            key={i}
            id={i}
            number={room.number}
            wallpaper={room.wallpaper}
            status={room.status}
            look={room.look}
            refusedAt={refused?.id === i ? refused.at : null}
            onPick={onPick && pick}
          />
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <div className="lot" key={`lot-${i}`} />
        ))}
        {overlay && (
          <div className="overlay">
            {rooms.map((_, i) => <div className="cell" key={i}>{overlay(i)}</div>)}
          </div>
        )}
      </div>

      <div className="lobby">
        {has('sofa')}
        {line ?? <ul className="line">
          {guests.map((guest) => {
            const inner = (
              <>
                <span className="wish">{guest.says}</span>
                <PegGuest look={guest.look} />
                {guest.mood !== undefined && (
                  <span className="patience"><i style={{ transform: `scaleX(${guest.mood})` }} className={guest.mood < 0.35 ? 'low' : ''} /></span>
                )}
              </>
            )
            return (
              <li key={guest.id}>
                {onSelect ? (
                  <button type="button" className={`guest ${guest.vip ? 'vip' : ''}`} aria-pressed={selected === guest.id} onClick={() => onSelect(guest.id)} aria-label={`${guest.name}: ${guest.says}`}>
                    {inner}
                  </button>
                ) : (
                  <div className="guest">{inner}</div>
                )}
              </li>
            )
          })}
        </ul>}
        {lobby}
        {has('palm')}
        <div className="desk">
        {has('tipjar')}
        <svg viewBox="0 0 120 84" aria-hidden="true">
          <rect x="22" y="2" width="84" height="32" rx="2" fill="#6b3d22" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <g key={k} transform={`translate(${32 + (k % 3) * 27} ${8 + Math.floor(k / 3) * 14})`} fill="#f0c34e">
              <circle cx="3" cy="3" r="3" /><rect x="2" y="4" width="2" height="7" />
            </g>
          ))}
          <rect x="2" y="46" width="116" height="7" rx="2" fill="#f3f5fa" />
          <rect x="8" y="53" width="104" height="31" fill="#8f5530" />
          <path d="M42 53 V84 M78 53 V84" stroke="#6b3d22" strokeWidth="2" />
          <path d="M86 46 a8 8 0 0 1 16 0z" fill="#e0a526" /><rect x="93" y="35" width="2" height="4" fill="#e0a526" />
        </svg>
        {onBell && <button type="button" className={`bell ${bellCue ? 'cue' : ''}`} onClick={onBell} aria-label="Bell on the front desk" />}
        </div>
      </div>
    </section>
  )
}
