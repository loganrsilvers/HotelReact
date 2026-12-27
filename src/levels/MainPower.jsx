import { useState } from 'react'
import Hotel from '../components/Hotel.jsx'
import { LessonPanel, useSteps, WallSwitch } from '../components/StepLesson.jsx'
import { checkGivePower, checkReadPower } from '../game/checkLessons.js'
import { play } from '../game/sound.js'

export default function MainPower({ hotelRooms, work, onWork, onPass, ...rest }) {
  const steps = [
    { goal: 'Pull the main breaker', guide: <p>The electrician wants the whole hotel dark for a minute. <strong>Flip the breaker</strong> in the lobby.</p> },
    {
      goal: 'Let each room listen for power',
      guide: (
        <>
          <p>The breaker is off and every light is still on. Rooms are deep inside floors, and passing a prop through every layer gets tedious. <strong>Context</strong> is a shortcut: a value that any component below can read directly.</p>
          <p><strong>Replace <code>true</code> with <code>useContext(Power)</code></strong> so the room asks instead of assuming.</p>
        </>
      ),
      slot: 'read',
      check: checkReadPower,
      answer: 'useContext(Power)',
      hints: ['It’s another hook, so it starts with use. Power goes in the parentheses.', 'It should read const power = useContext(Power);'],
      good: 'The rooms are listening. Now they need something to hear.',
    },
    {
      goal: 'Send out the breaker’s state',
      guide: (
        <>
          <p><code>&lt;Power value=…&gt;</code> gives a value to everything inside it. Right now it always says <code>true</code>.</p>
          <p><strong>Change it to <code>on</code></strong>, the state that the breaker controls.</p>
        </>
      ),
      slot: 'give',
      check: checkGivePower,
      answer: 'on',
      hints: ['Look at the useState line in Hotel. Which name holds the value?', 'It should read <Power value={on}>'],
      good: 'The whole building is wired to one breaker.',
    },
    { goal: 'Turn the hotel off and on again', guide: <p><strong>Flip the breaker off, then back on.</strong> The rooms get the news without a single prop on <code>Floor</code>.</p> },
  ]
  const lesson = useSteps({ steps, work, onWork, onPass, initial: { read: 'true', give: 'true' } })
  const { step } = lesson
  const [on, setOn] = useState(true)

  function flip() {
    play('click')
    if (step === 1 || step === 2) return lesson.say('The rooms aren’t listening yet. Finish the highlighted code first.')
    setOn(!on)
    if (step === 0) return lesson.advance()
    if (step === 3) on ? lesson.say('Lights out, all at once. Now turn it back on.') : lesson.advance('Every room at once, from one switch.')
  }

  // Going from step 2 to step 3 connects the breaker, so start that step switched on.
  steps[2].onGood = () => setOn(true)
  const dark = step > 2 && !on

  return (
    <>
      <Hotel
        rooms={hotelRooms.map((r, i) => ({ ...r, status: 'occupied', look: i }))}
        overlay={() => <span className={`blackout ${dark ? 'dark' : ''}`} />}
        lobby={<div className="fixtures"><WallSwitch on={on} label="Main power" onFlip={flip} /></div>}
      />
      <LessonPanel
        {...rest}
        title="Wire the main power"
        lesson={lesson}
        done={<p>Use context for things the whole app cares about, such as a theme, a language, or who’s signed in. For one or two layers, props are simpler.</p>}
        code={[
          'const Power = createContext(true);',
          '',
          'function Hotel() {',
          '  const [on, setOn] = useState(true);',
          '  return (',
          { slot: 'give', before: '    <Power value={', after: '}>' },
          '      <Floor />   {/* has two Rooms inside */}',
          '    </Power>',
          '  );',
          '}',
          '',
          'function Room() {',
          { slot: 'read', before: '  const power = ', after: ';' },
          '  return <Lamp lit={power} />;',
          '}',
        ]}
      />
    </>
  )
}
