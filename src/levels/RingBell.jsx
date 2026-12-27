import { useState } from 'react'
import Hotel from '../components/Hotel.jsx'
import { LessonPanel, useSteps } from '../components/StepLesson.jsx'
import { checkCall, checkRing } from '../game/checkLessons.js'
import { play } from '../game/sound.js'

const ADA = { id: 0, look: 0, name: 'Ada', says: 'Hello?' }

export default function RingBell({ hotelRooms, work, onWork, onPass, ...rest }) {
  const [rung, setRung] = useState(0)

  const steps = [
    {
      goal: 'Click the bell on the front desk',
      guide: <p>It’s night two, and nobody’s at the desk. <strong>Click the bell</strong> to call someone.</p>,
    },
    {
      goal: 'Give the bell something to do',
      guide: (
        <>
          <p>The bell doesn’t know what a click means. <code>onClick</code> is a prop that holds a function for React to run when someone clicks.</p>
          <p><strong>Type <code>ringBell</code> between the braces.</strong> No parentheses: you’re handing the function over, not running it yet.</p>
        </>
      ),
      slot: 'ring',
      check: checkRing,
      answer: 'ringBell',
      hints: ['The function is already written, at the top of the code.', 'It should read onClick={ringBell}.'],
      good: 'The bell is wired up. Give it a click.',
      onBad: (typed) => /^\s*ringBell\(\)/.test(typed) && play('bell'),
    },
    { goal: 'Ring it', guide: <p><strong>Click the bell again.</strong> React waits for the click, then calls <code>ringBell</code> for you.</p> },
    {
      goal: 'Call a guest by name',
      guide: (
        <>
          <p>Now for Ada. <code>callGuest</code> has to be told who to call, but <code>callGuest("Ada")</code> on its own would run right away.</p>
          <p><strong>Type <code>() =&gt; callGuest("Ada")</code>.</strong> The arrow makes a small new function that waits for the click.</p>
        </>
      ),
      slot: 'call',
      check: checkCall,
      answer: '() => callGuest("Ada")',
      hints: ['Start with empty parentheses and an arrow: () =>', 'It should read () => callGuest("Ada").'],
      good: 'Ada is listening for her name.',
    },
    { goal: 'Click Ada to check her in', guide: <p><strong>Click Ada</strong> in the lobby.</p> },
  ]
  const lesson = useSteps({ steps, work, onWork, onPass, initial: { ring: '', call: '' } })
  const { step } = lesson

  function ring() {
    if (step === 0) return lesson.advance()
    if (step === 1) return lesson.say('Still silent. Fill in the highlighted code first.')
    play('bell')
    setRung(rung + 1)
    if (step === 2) lesson.advance('Ding! Now that’s a front desk.')
  }
  function clickGuest() {
    if (step === 4) lesson.advance('Ada, room 101! She’s in.')
    else if (step < 5) lesson.say('Ada doesn’t know what a click means yet.')
  }

  const inside = step > 4
  const rooms = hotelRooms.map((r, i) => ({ ...r, status: inside && i === 0 ? 'occupied' : 'vacant', look: 0 }))

  return (
    <>
      <Hotel rooms={rooms} guests={inside ? [] : [{ ...ADA, says: rung ? 'That’s me' : ADA.says }]} onSelect={clickGuest} onBell={ring} bellCue={step === 0 || step === 2} />
      <LessonPanel
        {...rest}
        title="Ring the bell"
        lesson={lesson}
        done={<p>Props that start with <code>on</code> take a function. Pass its name when it needs nothing, or an arrow function when it does.</p>}
        code={[
          'function Lobby() {',
          '  function ringBell() { play("ding"); }',
          '  function callGuest(name) { checkIn(name); }',
          '',
          '  return (',
          '    <>',
          { slot: 'ring', before: '      <Bell onClick={', after: '} />' },
          { slot: 'call', from: 3, before: '      <Guest onClick={', after: '} />' },
          '    </>',
          '  );',
          '}',
        ]}
      />
    </>
  )
}
