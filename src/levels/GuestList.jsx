import { useState } from 'react'
import Hotel from '../components/Hotel.jsx'
import PegGuest from '../components/PegGuest.jsx'
import { LessonPanel, useSteps } from '../components/StepLesson.jsx'
import { checkGuestName, checkKey } from '../game/checkLessons.js'

const GUESTS = [
  { id: 41, look: 0, name: 'Ada' },
  { id: 57, look: 1, name: 'Moss' },
  { id: 63, look: 3, name: 'Juno' },
  { id: 78, look: 4, name: 'Ada' },
  { id: 90, look: 5, name: 'Pearl' },
]
const BAGS = ['#c8453b', '#3f8f63', '#e0a526', '#4b6cc1', '#8a4c8f', '#2a8c94']

// The bag is real React state: set when this Guest first appears, then remembered.
// With bad keys, React reuses a Guest for a different person and the bag stays behind.
function Guest({ guest, name, onClick }) {
  const [bag] = useState(guest)
  const wrong = bag.id !== guest.id
  return (
    <li>
      <button type="button" className="guest" onClick={onClick} aria-label={`${name}, holding ${wrong ? 'the wrong bag' : 'the right bag'}`}>
        <span className="wish">{name}</span>
        <PegGuest look={guest.look} />
        <span className={`bag-tag ${wrong ? 'wrong' : ''}`} style={{ '--bag': BAGS[bag.look] }}>#{bag.id}</span>
      </button>
    </li>
  )
}

export default function GuestList({ hotelRooms, work, onWork, onPass, ...rest }) {
  const [guests, setGuests] = useState(GUESTS)
  const [checkedIn, setCheckedIn] = useState(0)

  const steps = [
    {
      goal: 'Print the right name for each guest',
      guide: (
        <>
          <p>Five bookings, five guests called Otis. <code>guests.map</code> goes through the list and makes one <code>&lt;Guest /&gt;</code> for each booking. Each time, <code>guest</code> is that booking.</p>
          <p><strong>Change <code>name="Otis"</code> to <code>name={'{guest.name}'}</code></strong> to use the name from the booking.</p>
        </>
      ),
      slot: 'name',
      check: checkGuestName,
      answer: 'name={guest.name}',
      hints: ['Quotes are for fixed text. Curly braces are for a value.', 'It should read name={guest.name}'],
      good: 'One line of code, five different guests.',
    },
    { goal: 'Check in the first guest', guide: <p>Each guest is holding a bag tagged with their booking number. <strong>Click the first guest in line</strong> and keep an eye on the bags.</p> },
    {
      goal: 'Give every guest a key',
      guide: (
        <>
          <p>Ada left with someone else’s bag! With no <code>key</code>, React only knows guests by their place in line. The first one left, so everyone moved up and the bags stayed put.</p>
          <p><strong>Use <code>guest.id</code> as the key.</strong> It has to be something no other guest shares, and there are two Adas.</p>
        </>
      ),
      slot: 'key',
      check: checkKey,
      answer: 'guest.id',
      hints: ['Look at the booking in the first line of code. Which part is different for everyone?', 'It should read key={guest.id}'],
      good: 'Everyone has their own bag back.',
      onGood: () => setGuests(GUESTS),
    },
    { goal: 'Check in two guests with the right bags', guide: <p><strong>Click the first guest in line, twice.</strong> This time each bag should follow its owner.</p> },
  ]
  const lesson = useSteps({ steps, work, onWork, onPass, initial: { name: 'name="Otis"', key: '' } })
  const { step } = lesson

  function pick(guest) {
    if (step === 0) return lesson.say('Otis? They all say they’re Otis. Fix the names first.')
    if (step === 2) return lesson.say('Hold on, the bags are mixed up. Finish the highlighted code first.')
    if (step > 3) return
    if (guest !== guests[0]) return lesson.say('No cutting in line! Click the first guest, on the left.')
    setGuests(guests.slice(1))
    if (step === 1) return lesson.advance()
    setCheckedIn(checkedIn + 1)
    checkedIn === 0 ? lesson.say('Every bag moved with its owner. One more.') : lesson.advance('Every bag is with its owner. That’s what keys are for.')
  }

  const keyed = step > 2
  const line = (
    <ul className="line">
      {guests.map((guest, i) => (
        <Guest key={keyed ? guest.id : `place-${i}`} guest={guest} name={step > 0 ? guest.name : 'Otis'} onClick={() => pick(guest)} />
      ))}
    </ul>
  )
  const rooms = hotelRooms.map((r, i) => ({ ...r, status: i < checkedIn ? 'occupied' : 'vacant', look: GUESTS[i % 5].look }))

  return (
    <>
      <Hotel rooms={rooms} line={line} />
      <LessonPanel
        {...rest}
        title="Sort the luggage"
        lesson={lesson}
        done={<p>Use <code>map</code> to turn a list into components, and give each one a <code>key</code> that belongs to it, not to its place in line.</p>}
        readout={step === 2 && <p className="note bad-note">Red tags are bags with the wrong guest.</p>}
        code={[
          '// guests = [{ id: 41, name: "Ada" }, …]',
          'function Lobby({ guests }) {',
          '  return guests.map((guest) => (',
          { slot: 'name', until: 2, before: '    <Guest ', after: ' />' },
          { slot: 'key', from: 2, before: '    <Guest key={', after: '} name={guest.name} />' },
          '  ));',
          '}',
        ]}
      />
    </>
  )
}
