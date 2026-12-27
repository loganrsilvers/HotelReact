import { useState } from 'react'
import Hotel from '../components/Hotel.jsx'
import { Code, Edit, Goals, Hints, Message } from '../components/Panel.jsx'
import { parseRooms } from '../game/parseRooms.js'

const GUESTS = [{ id: 0, look: 3, name: 'Juno', says: 'I booked a room?' }]
const ANSWER = Array(6).fill('<Room />').join('\n')

export default function BuildRooms({ code, onCode, passed, onPass, onNext, nextLabel }) {
  const [rooms, setRooms] = useState(() => parseRooms(code).rooms ?? [])
  const [message, setMessage] = useState(null)

  function run() {
    const result = parseRooms(code)
    if (result.error) return setMessage({ kind: 'bad', text: result.error })
    setRooms(result.rooms)
    const n = result.rooms.length
    if (n === 6) {
      setMessage({ kind: 'good', text: 'Six rooms from one blueprint. If you repaint the blueprint, all six change.' })
      onPass()
    } else if (n === 0) {
      setMessage({ kind: 'bad', text: 'Still an empty lot. Type <Room /> in the highlighted area.' })
    } else {
      setMessage({ kind: '', text: `${n} built, ${6 - n} to go. Each <Room /> makes another copy, so add more lines.` })
    }
  }

  return (
    <>
      <Hotel rooms={rooms} guests={GUESTS} />
      <div className="panel">
        <h2>Build the rooms</h2>
        <p>
          A guest is here and there’s no hotel. You do have a blueprint called <code>Room</code>. In React, a
          blueprint is a <strong>component</strong>: a function that returns what to show. Use one by writing it as a tag.
        </p>
        <Goals goals={[['Build one room', rooms.length > 0], ['Fill the lot with six', rooms.length === 6]]} />
        <div className="code">
          <Code>{'function Hotel() {\n  return (\n    <Building>'}</Code>
          <Edit label="Rooms inside the building" value={code} onChange={onCode} onRun={run} />
          <Code>{'    </Building>\n  );\n}'}</Code>
        </div>
        <Message message={message} />
        <div className="actions">
          <button type="button" className="main" onClick={run}>Run code</button>
          {passed && <button type="button" className="next" onClick={onNext}>{nextLabel}</button>}
        </div>
        <Hints hints={['A component tag looks like HTML with a capital letter, and a slash to close it.', 'One room is <Room />. Put six of them on separate lines.']} onAnswer={() => onCode(ANSWER)} />
      </div>
    </>
  )
}
