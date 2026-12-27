import { useState } from 'react'
import Hotel from '../components/Hotel.jsx'
import { Code, Edit, Goals, Hints, Message } from '../components/Panel.jsx'
import { parseRooms, WALLPAPERS } from '../game/parseRooms.js'

const NUMBERS = [101, 102, 201, 202, 301, 302]
const GUESTS = [
  { id: 0, look: 1, name: 'Mr. Moss', says: '202, in green' },
  { id: 1, look: 4, name: 'Pearl', says: '301, in blue' },
]
const PAPERS = ['rose', 'gold', 'rose', 'green', 'blue', 'gold']
const ANSWER = NUMBERS.map((n, i) => `<Room number={${n}} wallpaper="${PAPERS[i]}" />`).join('\n')

function review(rooms) {
  const has = (n) => rooms.some((r) => String(r.number) === String(n))
  const papered = (n, paper) => rooms.some((r) => String(r.number) === String(n) && r.wallpaper === paper)
  return {
    numbered: rooms.length === 6 && NUMBERS.every(has),
    moss: papered(202, 'green'),
    pearl: papered(301, 'blue'),
  }
}

function explain(rooms) {
  const stray = rooms.flatMap(Object.keys).find((k) => k !== 'number' && k !== 'wallpaper')
  if (stray) return `Room never reads a prop called ${stray}, so nothing happens. It only knows number and wallpaper.`
  const paper = rooms.find((r) => r.wallpaper !== undefined && !WALLPAPERS.includes(r.wallpaper))
  if (paper) return `There’s no "${paper.wallpaper}" wallpaper in the stockroom. We have ${WALLPAPERS.join(', ')}.`
  const counts = {}
  for (const r of rooms) if (r.number !== undefined) counts[r.number] = (counts[r.number] ?? 0) + 1
  const twin = Object.entries(counts).find(([, n]) => n > 1)
  if (twin) return `${twin[1]} doors all say ${twin[0]}. Those guests are about to share a bed.`
  if (rooms.length < 6) return `Only ${rooms.length} rooms left standing. You need six.`
  if (!review(rooms).numbered) return `Use these numbers, once each: ${NUMBERS.join(', ')}.`
  return 'The doors are right. Now check who wants which wallpaper.'
}

export default function NumberDoors({ code, onCode, passed, onPass, onNext, nextLabel }) {
  const [rooms, setRooms] = useState(() => parseRooms(code).rooms ?? [])
  const [message, setMessage] = useState(null)
  const done = review(rooms)

  function run() {
    const result = parseRooms(code)
    if (result.error) return setMessage({ kind: 'bad', text: result.error })
    setRooms(result.rooms)
    const now = review(result.rooms)
    if (now.numbered && now.moss && now.pearl) {
      const odd = result.rooms.some((r) => !WALLPAPERS.includes(r.wallpaper))
      if (odd) return setMessage({ kind: 'bad', text: `Every room needs wallpaper from the stockroom: ${WALLPAPERS.join(', ')}.` })
      setMessage({ kind: 'good', text: 'Same blueprint, six different rooms. Only the rooms you changed flashed, because only their props changed.' })
      onPass(result.rooms)
    } else {
      setMessage({ kind: 'bad', text: explain(result.rooms) })
    }
  }

  return (
    <>
      <Hotel rooms={rooms} guests={GUESTS} />
      <div className="panel">
        <h2>Number the doors</h2>
        <p>
          Someone copied and pasted, and now every door says 101. The values on a tag are called <strong>props</strong>.
          They’re how you tell each copy of a component what makes it different.
        </p>
        <Goals
          goals={[
            [`Give each room its own number: ${NUMBERS.join(', ')}`, done.numbered],
            ['Green wallpaper in 202 for Mr. Moss', done.moss],
            ['Blue wallpaper in 301 for Pearl', done.pearl],
          ]}
        />
        <div className="code">
          <Code>{'function Hotel() {\n  return (\n    <Building>'}</Code>
          <Edit label="Rooms and their props" value={code} onChange={onCode} onRun={run} />
          <Code>{'    </Building>\n  );\n}'}</Code>
        </div>
        <Message message={message} />
        <div className="actions">
          <button type="button" className="main" onClick={run}>Run code</button>
          {passed && <button type="button" className="next" onClick={onNext}>{nextLabel}</button>}
        </div>
        <Hints
          hints={['Numbers go in curly braces and text goes in quotes. Change one line, run it, and watch which door flashes.', 'Pearl’s room is <Room number={301} wallpaper="blue" />. The first tag is the ground floor.']}
          onAnswer={() => onCode(ANSWER)}
        />
      </div>
    </>
  )
}
