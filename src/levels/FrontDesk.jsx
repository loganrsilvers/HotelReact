import { useState } from 'react'
import Hotel from '../components/Hotel.jsx'
import { LessonPanel, useSteps, WallSwitch } from '../components/StepLesson.jsx'
import { checkOpenState, checkSignProp, checkSwitchProps } from '../game/checkLessons.js'
import { play } from '../game/sound.js'

const GUESTS = ['Ada', 'Bruno', 'Pearl'].map((name, i) => ({ id: i, look: [0, 5, 4][i], name, says: ['You’re open!', 'Finally', 'Evening'][i] }))

export default function FrontDesk({ hotelRooms, work, onWork, onPass, ...rest }) {
  const steps = [
    { goal: 'Flip the switch by the desk', guide: <p>Night three. Time to light the sign. <strong>Flip the switch</strong> in the lobby.</p> },
    {
      goal: 'Move the state up into Hotel',
      guide: (
        <>
          <p>The switch moved, but the sign stayed dark. The state is inside <code>Switch</code>, and <code>Sign</code> can’t see in there. When two components need the same state, it goes in the parent they share.</p>
          <p><strong>Write the same <code>useState</code> line in <code>Hotel</code>.</strong> It’s still in <code>Switch</code> below, if you want to look.</p>
        </>
      ),
      slot: 'state',
      check: checkOpenState,
      answer: 'const [open, setOpen] = useState(false)',
      hints: ['It’s the pattern from night one: const [value, setValue] = useState(start).', 'It should read const [open, setOpen] = useState(false);'],
      good: 'Hotel is in charge of open now, so Switch doesn’t need its own copy.',
      onGood: () => setOpen(false),
    },
    {
      goal: 'Tell the sign whether you’re open',
      guide: (
        <>
          <p>State travels down as props, the same way you gave each room its number.</p>
          <p><strong>Pass <code>open={'{open}'}</code> to the sign.</strong> The first <code>open</code> is the prop’s name, and the one in braces is the value.</p>
        </>
      ),
      slot: 'sign',
      check: checkSignProp,
      answer: 'open={open}',
      hints: ['A prop is name={value}.', 'It should read <Sign open={open} />'],
      good: 'The sign is listening.',
    },
    {
      goal: 'Give the switch the value and the setter',
      guide: (
        <>
          <p>The switch needs two things: which way it’s pointing, and a way to change it.</p>
          <p><strong>Pass <code>open</code>, then pass <code>setOpen</code> the same way</strong>, with a space between them.</p>
        </>
      ),
      slot: 'switch',
      check: checkSwitchProps,
      answer: 'open={open} setOpen={setOpen}',
      hints: ['Two props side by side. Both are written name={name}.', 'It should read <Switch open={open} setOpen={setOpen} />'],
      good: 'All connected. Try the switch.',
    },
    { goal: 'Open the hotel', guide: <p><strong>Flip the switch.</strong> It calls <code>setOpen</code> in <code>Hotel</code>, and the new value goes down to both of them.</p> },
  ]
  const lesson = useSteps({ steps, work, onWork, onPass, initial: { state: '', sign: '', switch: '' } })
  const { step } = lesson
  const [open, setOpen] = useState(step > 4)

  function flip() {
    play('click')
    if (step === 0) {
      setOpen(true)
      return lesson.advance()
    }
    if (step === 1) return setOpen(!open)
    if (step < 4) return lesson.say('The switch isn’t connected to anything yet. Finish the highlighted code first.')
    setOpen(!open)
    if (step === 4) lesson.advance('The sign lit up and the guests came in. One piece of state, shared by two components.')
  }
  const lit = open && step >= 4

  return (
    <>
      <Hotel
        rooms={hotelRooms}
        guests={lit ? GUESTS : []}
        lobby={
          <div className="fixtures">
            <span className={`neon ${lit ? 'lit' : ''}`}>{lit ? 'Open' : 'Closed'}</span>
            <WallSwitch on={open} label="Sign" onFlip={flip} />
          </div>
        }
      />
      <LessonPanel
        {...rest}
        title="Run the front desk"
        lesson={lesson}
        done={<p>This is called <strong>lifting state up</strong>. Put state in the closest parent that everyone who needs it shares, then pass it down.</p>}
        code={[
          'function Hotel() {',
          { slot: 'state', from: 1, before: '  ', after: ';' },
          '  return (',
          '    <Lobby>',
          { slot: 'sign', before: '      <Sign ', after: ' />' },
          { slot: 'switch', before: '      <Switch ', after: ' />' },
          '    </Lobby>',
          '  );',
          '}',
          '',
          { until: 2, text: 'function Switch() {\n  const [open, setOpen] = useState(false);\n  return <Lever on={open} onFlip={() => setOpen(!open)} />;\n}' },
          { from: 2, text: 'function Switch({ open, setOpen }) {\n  return <Lever on={open} onFlip={() => setOpen(!open)} />;\n}' },
        ]}
      />
    </>
  )
}
