import { useCallback, useEffect, useRef, useState } from 'react'
import Hotel from '../components/Hotel.jsx'
import { LessonPanel, useSteps } from '../components/StepLesson.jsx'
import { checkStartAlarm, checkStopAlarm } from '../game/checkLessons.js'
import { play } from '../game/sound.js'

// The lesson's component, for real: it exists only while the room is occupied.
// Until the player writes the cleanup, its alarm is left behind when it goes.
function WakeUpCall({ room, cleanup, startAlarm, stopAlarm }) {
  useEffect(() => {
    const alarm = startAlarm(room)
    if (cleanup) return () => stopAlarm(alarm)
  }, [room, cleanup, startAlarm, stopAlarm])
  return null
}

export default function WakeUpCalls({ hotelRooms, work, onWork, onPass, ...rest }) {
  const [guests, setGuests] = useState({}) // room index: true while someone is staying
  const [alarms, setAlarms] = useState([])
  const nextId = useRef(0)
  const startAlarm = useCallback((room) => {
    const id = nextId.current++
    setAlarms((all) => [...all, { id, room }])
    return id
  }, [])
  const stopAlarm = useCallback((id) => setAlarms((all) => all.filter((a) => a.id !== id)), [])

  const ringing = alarms.length > 0
  useEffect(() => {
    if (!ringing) return
    play('alarm')
    const timer = setInterval(() => play('alarm'), 1500)
    return () => clearInterval(timer)
  }, [ringing])

  const steps = [
    {
      goal: 'Set an alarm when a guest arrives',
      guide: (
        <>
          <p>Guests want wake-up calls. An alarm clock isn’t something React draws on the screen, so starting one goes in an <strong>effect</strong>: code that runs after the component appears.</p>
          <p><strong>Type <code>const alarm = startAlarm(number)</code>.</strong> Saving it as <code>alarm</code> lets you find the same one later.</p>
        </>
      ),
      slot: 'start',
      check: checkStartAlarm,
      answer: 'const alarm = startAlarm(number)',
      hints: ['Make a new const called alarm, and set it to whatever startAlarm gives back.', 'It should read const alarm = startAlarm(number);'],
      good: 'Alarms are ready.',
    },
    { goal: 'Check a guest in, then out', guide: <p><strong>Click a room</strong> to check someone in. When the alarm rings, <strong>click it again</strong> to check them out.</p> },
    {
      goal: 'Turn it off when the guest leaves',
      guide: (
        <>
          <p>The room is empty and the alarm is still ringing! React removed the component, but it can’t know about a clock you started yourself.</p>
          <p>If an effect returns a function, React runs it when the component goes away. <strong>Type <code>stopAlarm(alarm)</code></strong> to finish that function.</p>
        </>
      ),
      slot: 'stop',
      check: checkStopAlarm,
      answer: 'stopAlarm(alarm)',
      hints: ['Call stopAlarm, and tell it which alarm.', 'It should read return () => stopAlarm(alarm);'],
      good: 'Quiet at last. Now see if it stays that way.',
      onGood: () => { setAlarms([]); setGuests({}) },
    },
    { goal: 'Check another guest in and out', guide: <p><strong>Click a room twice</strong>: once to check in, once to check out. Then listen.</p> },
  ]
  const lesson = useSteps({ steps, work, onWork, onPass, initial: { start: '', stop: '' } })
  const { step } = lesson

  function pick(i) {
    if (step === 0) return lesson.say('Set up the alarm first, in the highlighted code.')
    if (step === 2) return lesson.say('Nobody can sleep through that. Fix the alarm first.')
    const leaving = guests[i]
    setGuests({ ...guests, [i]: !leaving })
    if (!leaving) return lesson.say(`Room ${hotelRooms[i].number} is ringing. Click it again to check them out.`)
    if (step === 1) lesson.advance()
    else if (step === 3) lesson.advance('Silence. The effect cleaned up after itself.')
  }

  const overlay = (i) => alarms.some((a) => a.room === i) && (
    <span className={`alarm ${guests[i] ? '' : 'ghost'}`}>
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="10" cy="9" r="6" fill="#e0a526" /><circle cx="30" cy="9" r="6" fill="#e0a526" />
        <circle cx="20" cy="22" r="14" fill="#c8453b" /><circle cx="20" cy="22" r="10" fill="#fff" /><path d="M20 15 V22 L25 25" stroke="#1d2446" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
      Ring!
    </span>
  )

  return (
    <>
      <Hotel rooms={hotelRooms.map((r, i) => ({ ...r, status: guests[i] ? 'occupied' : 'vacant', look: i }))} onPick={pick} overlay={overlay} />
      {hotelRooms.map((_, i) => guests[i] && <WakeUpCall key={i} room={i} cleanup={step > 2} startAlarm={startAlarm} stopAlarm={stopAlarm} />)}
      <LessonPanel
        {...rest}
        title="Set the wake-up calls"
        lesson={lesson}
        done={<p>Whatever an effect starts, its cleanup should stop. That goes for timers, music and connections. The <code>[]</code> means “only run this when the component first appears”.</p>}
        code={[
          'function WakeUpCall({ number }) {',
          '  useEffect(() => {',
          { slot: 'start', before: '    ', after: ';' },
          { slot: 'stop', from: 2, before: '    return () => ', after: ';' },
          '  }, []);',
          '  // …',
          '}',
        ]}
      />
    </>
  )
}
