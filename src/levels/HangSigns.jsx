import { useState } from 'react'
import Hotel from '../components/Hotel.jsx'
import { LessonPanel, useSteps } from '../components/StepLesson.jsx'
import { checkSign } from '../game/checkLessons.js'
import { play } from '../game/sound.js'

const START = ['occupied', 'dirty', 'vacant', 'occupied', 'dirty', 'vacant']

export default function HangSigns({ hotelRooms, work, onWork, onPass, ...rest }) {
  const steps = [
    {
      goal: 'Try to clean a dirty room',
      guide: <p>Two rooms need cleaning. <strong>Click a dirty room</strong> to send housekeeping in.</p>,
    },
    {
      goal: 'Hang “Do not disturb” only on occupied rooms',
      guide: (
        <>
          <p>Every room shows the sign, because nothing says when it shouldn’t. In JSX, <code>condition && &lt;Sign /&gt;</code> means “if this is true, show that”.</p>
          <p><strong>Put <code>status === "occupied" &amp;&amp;</code> in front of the sign.</strong> Three equals signs ask a question. One would change the value.</p>
        </>
      ),
      slot: 'quiet',
      check: checkSign('occupied', 'DoNotDisturb'),
      answer: 'status === "occupied" && <DoNotDisturb />',
      hints: ['The question goes first, then &&, then the sign that’s already there.', 'It should read status === "occupied" && <DoNotDisturb />'],
      good: 'Only the sleeping guests have signs now.',
    },
    {
      goal: 'Show a broom on dirty rooms',
      guide: (
        <>
          <p>Housekeeping wants to spot dirty rooms from the hallway. It’s the same pattern with a different question.</p>
          <p><strong>Show <code>&lt;Broom /&gt;</code> when <code>status</code> is <code>"dirty"</code>.</strong> Write the whole thing this time.</p>
        </>
      ),
      slot: 'broom',
      check: checkSign('dirty', 'Broom'),
      answer: 'status === "dirty" && <Broom />',
      hints: ['Look at the line above and change two words.', 'It should read status === "dirty" && <Broom />'],
      good: 'Brooms are out.',
    },
    { goal: 'Clean both dirty rooms', guide: <p><strong>Click the two rooms with brooms.</strong> When the status changes, the broom leaves on its own.</p> },
  ]
  const lesson = useSteps({ steps, work, onWork, onPass, initial: { quiet: '<DoNotDisturb />', broom: '' } })
  const { step } = lesson
  const [statuses, setStatuses] = useState(() => (step > 3 ? START.map((s) => (s === 'dirty' ? 'vacant' : s)) : START))

  function pick(i) {
    const status = statuses[i]
    if (step === 0) {
      if (status === 'dirty') return lesson.advance()
      return lesson.say('That one’s fine. Look for a room with its things on the floor.')
    }
    if (status !== 'dirty') return lesson.say(status === 'occupied' ? 'Shh, someone’s asleep.' : 'That room is already clean.')
    if (step < 3) return lesson.say('Housekeeping is waiting for the right signs. Finish the highlighted code first.')
    const next = statuses.with(i, 'vacant')
    play('clean')
    setStatuses(next)
    if (step === 3) next.includes('dirty') ? lesson.say('One down. One broom left.') : lesson.advance('Spotless. You never told the brooms to go away. You only said when to show them.')
  }

  const overlay = (i) => (
    <>
      {(step < 2 || statuses[i] === 'occupied') && <span className="tag quiet-tag">Do not disturb</span>}
      {step > 2 && statuses[i] === 'dirty' && <Broom />}
    </>
  )

  return (
    <>
      <Hotel rooms={hotelRooms.map((r, i) => ({ ...r, status: statuses[i], look: i }))} onPick={pick} overlay={overlay} />
      <LessonPanel
        {...rest}
        title="Hang the signs"
        lesson={lesson}
        done={<p>This is <strong>conditional rendering</strong>. You describe when something should be there, and React adds and removes it.</p>}
        readout={step === 1 && <p className="note bad-note">Housekeeping turned back. The sign said “Do not disturb”.</p>}
        code={[
          'function Room({ status }) {',
          '  return (',
          '    <Door>',
          { slot: 'quiet', before: '      {', after: '}' },
          { slot: 'broom', from: 2, before: '      {', after: '}' },
          '    </Door>',
          '  );',
          '}',
        ]}
      />
    </>
  )
}

export function Broom() {
  return (
    <svg className="broom" viewBox="0 0 30 60" aria-hidden="true">
      <path d="M15 0 V36" stroke="#7b4a2c" strokeWidth="4" strokeLinecap="round" />
      <path d="M8 34 H22 L28 58 H2Z" fill="#f0c34e" /><path d="M8 34 H22 V40 H8Z" fill="#c8453b" />
      <path d="M10 44 L8 58 M15 44 V58 M20 44 L22 58" stroke="#b98a1c" strokeWidth="1.5" />
    </svg>
  )
}
