import { useRef, useState } from 'react'
import Hotel from '../components/Hotel.jsx'
import { Code, EditLine, Goals, Hints, Message } from '../components/Panel.jsx'
import { checkNames, checkSetter, checkStart, NAMES, SETTER, setterName, START } from '../game/checkState.js'

const NEXT = { vacant: 'occupied', occupied: 'dirty', dirty: 'vacant' }
const GUESTS = [
  { id: 0, look: 0, name: 'Ada', says: 'Checking in' },
  { id: 1, look: 5, name: 'Bruno', says: 'Me too' },
]

// The steps build up const [status, setStatus] = useState("vacant"); a piece at a time.
const CLICK = 0, WRAP = 1, NAME = 2, CALL = 3, TRY = 4

// `lesson` is { step, start, names, assign }: the current step and the code so far.
export default function OpenRooms({ hotelRooms, lesson, onLesson, passed, onPass, onNext, nextLabel }) {
  const { step, start, names, assign } = lesson
  const setter = setterName(names)

  // Before the fix, clicks land in this ref: the value changes, but React is
  // never told, so no room re-renders. It's the real bug, not an imitation.
  const memory = useRef(hotelRooms.map(() => 'vacant'))
  const [statuses, setStatuses] = useState(() => hotelRooms.map(() => 'vacant'))
  const [last, setLast] = useState(null)
  const [message, setMessage] = useState(null)

  function handlePick(id) {
    if (step > CLICK && step < TRY) {
      setMessage({ kind: '', text: 'The sign is still stuck. Finish the highlighted code, then try the rooms again.' })
      return
    }
    const after = NEXT[memory.current[id]]
    memory.current[id] = after
    setLast({ id, value: after })

    if (step === CLICK) {
      setMessage({ kind: 'bad', text: 'The guest went in, but the door still says vacant.' })
      onLesson({ step: WRAP })
      return
    }
    setStatuses((all) => all.map((s, i) => (i === id ? after : s)))
    if (after === 'vacant') {
      setMessage({ kind: 'good', text: 'In, out, and cleaned. Each time you called the setter, React re-rendered that one room.' })
      onPass()
    } else {
      setMessage({ kind: '', text: after === 'occupied' ? 'The sign flipped by itself. Click the same room again to check them out.' : 'They left a mess. Click once more to clean it.' })
    }
  }

  function run() {
    const problem = step === WRAP ? checkStart(start) : step === NAME ? checkNames(names) : checkSetter(assign, setter)
    if (problem) return setMessage({ kind: 'bad', text: problem })

    if (step === WRAP) {
      setMessage({ kind: 'good', text: 'React is keeping track of the status now.' })
      onLesson({ step: NAME, start: START })
    } else if (step === NAME) {
      setMessage({ kind: 'good', text: 'That’s the whole useState line. You’ll write one like it in almost every React app.' })
      onLesson({ step: CALL, names: `const [status, ${setterName(names)}]` })
    } else {
      memory.current = hotelRooms.map(() => 'vacant')
      setLast(null)
      setMessage({ kind: 'good', text: 'The rooms can tell React when they change. Click one to check a guest in.' })
      onLesson({ step: TRY, assign: `${setter}(next);` })
    }
  }

  const guide = [
    <p>Guests are waiting. A room should go from vacant to occupied to dirty. <strong>Click any room</strong> to check someone in, and watch the sign on its door.</p>,
    <>
      <p>
        Your click ran <code>status = next</code>, the same as writing <code>status = "occupied"</code>. The variable did
        change, but nobody told React, so the door was never redrawn.
      </p>
      <p>
        First, let React look after the value. <strong>Put <code>useState(</code> before <code>"vacant"</code> and <code>)</code> after it.</strong> Leave
        it as vacant, because that’s how every room starts.
      </p>
    </>,
    <>
      <p>
        <code>useState</code> hands back two things: the value, and a function that changes it. Right now one name is
        holding both.
      </p>
      <p>
        <strong>Replace <code>let status</code> with <code>const [status, setStatus]</code></strong> to give each one its own name.
      </p>
    </>,
    <>
      <p>
        The click still says <code>status = next</code>, which React can’t see. <code>{setter}</code> changes the value
        and tells React to redraw the room.
      </p>
      <p>
        <strong>Call <code>{setter}</code> with <code>next</code> in its parentheses</strong>, in place of the equals sign.
        On a vacant room, <code>next</code> is <code>"occupied"</code>.
      </p>
    </>,
    <p>
      Try it out. <code>status</code> is what the door shows, <code>{setter}</code> changes it, and <code>"vacant"</code> is
      where it starts. <strong>Click one room three times</strong>: check in, check out, clean.
    </p>,
  ][step]

  const edit = {
    [WRAP]: { label: 'Starting value of status', value: start, onChange: (v) => onLesson({ start: v }) },
    [NAME]: { label: 'Names for the value and its function', value: names, onChange: (v) => onLesson({ names: v }), focus: true },
    [CALL]: { label: 'Change status', value: assign, onChange: (v) => onLesson({ assign: v }), focus: true },
  }[step]

  const hints = {
    [WRAP]: { list: ['Only the part after the equals sign changes, and "vacant" stays inside it.', 'It should read useState("vacant").'], fill: () => onLesson({ start: START }) },
    [NAME]: { list: ['Square brackets with a comma between two names. The value comes first and the function second.', 'It should read const [status, setStatus].'], fill: () => onLesson({ names: NAMES }) },
    [CALL]: { list: ['Calling a function means writing its name, then parentheses with the value inside.', `It should read ${setter}(next);`], fill: () => onLesson({ assign: SETTER.replace('setStatus', setter) }) },
  }[step]

  const readout = step === NAME
    ? [['First thing', '"vacant"'], ['Second thing', 'a function']]
    : step === CALL
      ? [['status', '"vacant"'], [setter, 'a function']]
      : [
          [last ? `Room ${hotelRooms[last.id].number} in memory` : 'In memory', last?.value ?? 'vacant'],
          ['On the door', last ? statuses[last.id] : 'vacant'],
        ]
  const stuck = step === WRAP && last !== null

  const rooms = hotelRooms.map((r, i) => ({ ...r, status: statuses[i], look: i }))

  return (
    <>
      <Hotel rooms={rooms} guests={GUESTS} onPick={handlePick} />
      <div className="panel">
        <h2>Open for guests</h2>
        <Goals
          current={passed ? undefined : step}
          goals={[
            ['Click a room and see what goes wrong', step > CLICK],
            ['Hand the starting value to useState', step > WRAP],
            ['Name the two things it gives back', step > NAME],
            ['Change the status with the function', step > CALL],
            ['Check a guest in, check them out, clean the room', passed],
          ]}
        />
        <Message message={message} />
        <div className="guide">{guide}</div>
        <dl className="readout">
          {readout.map(([name, value], i) => (
            <div key={i} className={stuck && i === 1 ? 'wrong' : ''}><dt>{name}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        <div className="code">
          <Code>{'function Room({ number, wallpaper }) {'}</Code>
          {step === WRAP ? <EditLine key="wrap" {...edit} before="  let status = " after=";" onRun={run} />
            : step === NAME ? <EditLine key="name" {...edit} before="  " after={` = ${start};`} onRun={run} />
            : <Code>{step === CLICK ? '  let status = "vacant";' : `  ${names} = ${start};`}</Code>}
          <Code>{'\n  function handleClick() {\n    const next = nextStatus(status);'}</Code>
          {step === CALL ? <EditLine key="call" {...edit} before="    " onRun={run} /> : <Code>{`    ${step === TRY ? assign : 'status = next;'}`}</Code>}
          <Code>{'  }\n\n  return <Door sign={status} onClick={handleClick} />;\n}'}</Code>
        </div>
        <div className="actions">
          {edit && <button type="button" className="main" onClick={run}>Run code</button>}
          {passed && <button type="button" className="next" onClick={onNext}>{nextLabel}</button>}
        </div>
        {hints && <Hints key={step} hints={hints.list} onAnswer={hints.fill} />}
      </div>
    </>
  )
}
