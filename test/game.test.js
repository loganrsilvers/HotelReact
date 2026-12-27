import { checkCall, checkGivePower, checkGuestName, checkKey, checkOpenState, checkReadPower, checkRing, checkSign, checkSignProp, checkStartAlarm, checkStopAlarm, checkSwitchProps } from '../src/game/checkLessons.js'
import { finish, NEW_GAME, rankFor, replay, restore } from '../src/game/progress.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { parseRooms } from '../src/game/parseRooms.js'
import { checkNames, checkSetter, checkStart, NAMES, SETTER, setterName, START } from '../src/game/checkState.js'
import { createRush, rushReducer, rushStars, suits } from '../src/game/rush.js'

test('reads rooms and props', () => {
  assert.deepEqual(parseRooms('<Room />\n<Room number={101} wallpaper="blue"/><Room></Room>').rooms, [{}, { number: 101, wallpaper: 'blue' }, {}])
  assert.deepEqual(parseRooms('').rooms, [])
})

test('explains common mistakes', () => {
  assert.match(parseRooms('<room />').error, /capital/)
  assert.match(parseRooms('<Room>').error, /closed/)
  assert.match(parseRooms('<Room').error, /closed/)
  assert.match(parseRooms('<Room number=101 />').error, /curly/)
  assert.match(parseRooms('<Room number={101 />').error, /finished/)
  assert.match(parseRooms('Room').error, /expected a tag/)
  assert.match(parseRooms('<Room />'.repeat(7)).error, /fits 6/)
})

test('state lesson: hand the starting value to useState', () => {
  assert.equal(checkStart(START), null)
  assert.equal(checkStart("let status = useState('vacant');"), null)
  assert.equal(checkStart('useState(“vacant”)'), null)
  assert.match(checkStart('"vacant"'), /plain value/)
  assert.match(checkStart('status = "occupied"'), /starts out/)
  assert.match(checkStart('useState("occupied")'), /start vacant/)
  assert.match(checkStart('usestate("vacant")'), /capitals/)
  assert.match(checkStart('useState()'), /starting value/)
  assert.match(checkStart('useState(vacant)'), /quotes/)
  assert.match(checkStart('useState "vacant"'), /parentheses/)
  assert.match(checkStart('const [status, setStatus] = useState("vacant");'), /step ahead/)
})

test('state lesson: name both things', () => {
  assert.equal(checkNames(NAMES), null)
  assert.equal(checkNames('const [status, setStatus] = useState("vacant");'), null)
  assert.equal(checkNames('const [status,change]'), null)
  assert.equal(setterName('const [status,change]'), 'change')
  assert.match(checkNames('let status'), /two names/)
  assert.match(checkNames('status = "occupied"'), /two names/)
  assert.match(checkNames('const {status, setStatus}'), /square brackets/)
  assert.match(checkNames('[status, setStatus]'), /const/)
  assert.match(checkNames('const status, setStatus'), /square brackets/)
  assert.match(checkNames('const [status]'), /comma/)
  assert.match(checkNames('const [setStatus, status]'), /Swap/)
})

test('state lesson: call the setter', () => {
  assert.equal(checkSetter(SETTER), null)
  assert.equal(checkSetter('change(next)', 'change'), null)
  assert.match(checkSetter('status = "occupied"'), /equals sign/)
  assert.match(checkSetter('setStatus = next'), /parentheses/)
  assert.match(checkSetter('setStatus("occupied")'), /every click/)
  assert.match(checkSetter('setStatus()'), /next/)
  assert.match(checkSetter('setstatus(next)'), /nothing called/)
})

// [check, answers that pass, [wrong answer, what the explanation mentions]...]
const quiet = checkSign('occupied', 'DoNotDisturb')
const LESSONS = {
  bell: [checkRing, ['ringBell', '() => ringBell()'], ['ringBell()', /right away/], ['"ringBell"', /Quotes/], ['ringbell', /capital/], ['', /ringBell/]],
  call: [checkCall, ['() => callGuest("Ada")', "()=>callGuest('Ada');"], ['callGuest("Ada")', /right now/], ['callGuest', /who/], ['() => callGuest(Ada)', /quotes/]],
  signs: [quiet, ['status === "occupied" && <DoNotDisturb />', "status=='occupied'&&<DoNotDisturb/>", 'status === "occupied" ? <DoNotDisturb /> : null'], ['<DoNotDisturb />', /in front/], ['status = "occupied" && <DoNotDisturb />', /three/], ['if (status === "occupied") <DoNotDisturb />', /if can/], ['status === occupied && <DoNotDisturb />', /quotes/], ['status === "dirty" && <DoNotDisturb />', /occupied/], ['status === "occupied" <DoNotDisturb />', /&&/], ['status === "occupied" &&', /After/]],
  names: [checkGuestName, ['name={guest.name}'], ['name="Ada"', /same name/], ['name="guest.name"', /literal/], ['name={guest}', /whole/], ['name=guest.name', /curly/]],
  keys: [checkKey, ['guest.id'], ['guest.name', /two guests/], ['index', /place in line/], ['Math.random()', /every time/], ['id', /guest\.id/]],
  lift: [checkOpenState, ['const [open, setOpen] = useState(false);'], ['const open = useState(false)', /square/], ['const [open, setOpen] = useState("false")', /No quotes/], ['const [open, setOpen] = useState()', /starting/], ['open = false', /useState/]],
  sign: [checkSignProp, ['open={open}'], ['open', /always/], ['open="open"', /Quotes/], ['open={true}', /never changes/]],
  switch: [checkSwitchProps, ['open={open} setOpen={setOpen}', 'setOpen={setOpen} open={open}'], ['open={open}', /setOpen/], ['open={open} setOpen={setOpen()}', /parentheses/]],
  alarm: [checkStartAlarm, ['const alarm = startAlarm(number);'], ['startAlarm(number)', /Save/], ['const alarm = startAlarm()', /Which/]],
  stop: [checkStopAlarm, ['stopAlarm(alarm)'], ['stopAlarm()', /Which/], ['() => stopAlarm(alarm)', /already/]],
  read: [checkReadPower, ['useContext(Power)'], ['Power', /listen/], ['useContext(power)', /capital/], ['true', /fixed/]],
  give: [checkGivePower, ['on'], ['true', /never/], ['"on"', /Quotes/]],
}
for (const [name, [check, right, ...wrong]] of Object.entries(LESSONS)) {
  test(`later lessons: ${name}`, () => {
    for (const code of right) assert.equal(check(code), null, code)
    for (const [code, says] of wrong) assert.match(check(code) ?? 'passed', says, code)
  })
}

test('stars, pay and replays', () => {
  let g = finish(NEW_GAME, 0, 2)
  assert.deepEqual([g.money, g.unlocked, g.stars[0]], [100, 1, 2])
  g = finish(replay(g, 0), 0, 3)
  assert.equal(g.money, 150)
  g = finish(replay(g, 0), 0, 1)
  assert.deepEqual([g.money, g.stars[0]], [150, 3])
  assert.equal(finish(g, 11, 3).unlocked, 11)
  assert.equal(rankFor(36), 'Owner')
})

test('saves from the one-night version carry over', () => {
  const g = restore({ level: 3, unlocked: 3, hotelRooms: [] })
  assert.deepEqual([g.lesson.step, g.stars[2], g.done[2], g.money], [4, 3, true, 450])
  assert.equal(restore(null).level, 0)
})

const rooms = [101, 102, 201, 202, 301, 302].map((number, i) => ({ number, wallpaper: ['rose', 'gold', 'rose', 'green', 'blue', 'gold'][i] }))
const ALL = { bell: true, glow: true, tips: true, match: true, early: true, clean: true }

// Plays one action every `pace` seconds: serve whoever fits a vacant room, otherwise clean.
function playNight(shift, perks, pace) {
  let s = rushReducer(null, { type: 'restart', rooms, shift, perks })
  for (let next = 1; s.phase === 'open';) {
    s = rushReducer(s, { type: 'tick', dt: 0.1 })
    if (s.clock < next) continue
    next += pace
    const guest = [...s.queue].sort((a, b) => a.patience - b.patience).find((g) => s.rooms.some((r) => r.status === 'vacant' && suits(g, r)))
    const dirty = s.rooms.findIndex((r) => r.status === 'dirty')
    if (guest) {
      s = rushReducer(s, { type: 'select', id: guest.id })
      s = rushReducer(s, { type: 'room', id: s.rooms.findIndex((r) => r.status === 'vacant' && suits(guest, r)) })
    } else if (dirty >= 0) s = rushReducer(s, { type: 'room', id: dirty })
  }
  return s
}

test('every rush can be finished', () => {
  for (const [shift, perks] of [[0, {}], [1, { bell: true, glow: true, tips: true }], [2, ALL]]) {
    const s = playNight(shift, perks, 0.6)
    assert.equal(s.phase, 'done')
    assert.ok(rushStars(s) >= 1, `shift ${shift}: served ${s.served}, lost ${s.lost}`)
  }
})

test('rush powers', () => {
  const guest = (id, wish, want) => ({ id, look: 0, name: 'A', stay: 6, patience: 5, max: 16, wish, want })
  const s = { ...createRush({ rooms, perks: ALL }), phase: 'open', queue: [guest(1, 'number', '302'), guest(2, 'any', null)], selected: 1 }
  const matched = rushReducer(s, { type: 'room', id: 0 })
  assert.deepEqual([matched.served, matched.queue[0].id, matched.selected, matched.money], [1, 1, 1, 45])
  assert.equal(rushReducer({ ...s, perks: {} }, { type: 'room', id: 0 }).served, 0)
  assert.equal(rushReducer(s, { type: 'bell' }).queue[0].patience, 11)
  const dirty = { ...s, rooms: s.rooms.map((r) => ({ ...r, status: 'dirty' })) }
  assert.ok(rushReducer(dirty, { type: 'cleanAll' }).rooms.every((r) => r.status === 'vacant'))
})
