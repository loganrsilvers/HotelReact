// The rush, as a pure reducer. All randomness happens once, in createRush.

export const NIGHT_LENGTH = 60
export const PATIENCE = 16
export const NEED_SERVED = 8
const BELL_TIME = 6
const MAX_QUEUE = 5
const POP_TIME = 1.2
const NAMES = ['Ada', 'Mr. Moss', 'Juno', 'Otis', 'Pearl', 'Bruno', 'Wren', 'Hal', 'Inez', 'Teddy']

// One entry per night: seconds between guests at the start and at the busiest, and how often a VIP turns up.
const SHIFTS = [
  { gap: 4, fastest: 2.3, vip: 0 },
  { gap: 3.3, fastest: 1.9, vip: 0.15 },
  { gap: 2.8, fastest: 1.6, vip: 0.2 },
]

const pick = (list) => list[Math.floor(Math.random() * list.length)]

// `perks` are the powers earned in lessons; `owned` is what the player bought in the shop.
export function createRush({ rooms, shift = 0, perks = {}, owned = [] }) {
  const { gap, fastest, vip } = SHIFTS[shift]
  const arrivals = []
  let at = 0.4
  for (let i = 0; at < NIGHT_LENGTH - 11; i++) {
    const wish = i < 2 ? 'any' : pick(['any', 'any', 'number', 'wallpaper'])
    const room = pick(rooms)
    const isVip = i > 2 && Math.random() < vip
    const patience = (isVip ? 10 : PATIENCE) + (owned.includes('sofa') ? 4 : 0)
    arrivals.push({
      id: i,
      look: i % 6,
      name: NAMES[i % NAMES.length],
      at,
      stay: (6 + Math.random() * 3) * (perks.early ? 0.75 : 1),
      patience,
      max: patience,
      vip: isVip,
      wish,
      want: wish === 'number' ? String(room.number) : wish === 'wallpaper' ? room.wallpaper : null,
    })
    at += Math.max(fastest, gap - i * 0.14)
  }
  return {
    phase: 'ready',
    shift,
    perks,
    owned,
    clock: 0,
    arrivals,
    queue: [],
    selected: null,
    rooms: rooms.map((r) => ({ ...r, status: 'vacant', look: null, until: null })),
    money: 0,
    served: 0,
    lost: 0,
    cleaned: 0,
    streak: 0,
    bestStreak: 0,
    bellUsed: false,
    cleanUsed: false,
    pops: [], // money floating up from a room
    note: '',
    refused: null,
  }
}

export const rushStars = ({ served, lost }) => (served < NEED_SERVED ? 0 : lost <= 1 ? 3 : lost <= 4 ? 2 : 1)

// Each check-in in a row is worth $5 more, up to $30. A walkout or a wrong room ends the streak.
export const streakBonus = (streak) => Math.min(30, Math.max(0, streak - 1) * 5)

export const describeWish = (guest) =>
  guest.wish === 'number' ? `Room ${guest.want}` : guest.wish === 'wallpaper' ? `${guest.want} walls` : 'Any room'

export const suits = (guest, room) =>
  guest.wish === 'any' ||
  (guest.wish === 'number' ? String(room.number) === guest.want : room.wallpaper === guest.want)

export function rushReducer(state, action) {
  switch (action.type) {
    case 'restart':
      return { ...createRush(action), phase: 'open' }

    case 'tick': {
      if (state.phase !== 'open') return state
      const clock = state.clock + action.dt
      let { arrivals, lost, note, streak } = state
      const waiting = []
      for (const guest of state.queue) {
        const patience = guest.patience - action.dt
        if (patience > 0) waiting.push({ ...guest, patience })
        else {
          lost += 1
          streak = 0
          note = `${guest.name} got tired of waiting and left.`
        }
      }
      while (arrivals.length && arrivals[0].at <= clock && waiting.length < MAX_QUEUE) {
        waiting.push(arrivals[0])
        arrivals = arrivals.slice(1)
      }
      const rooms = state.rooms.map((r) =>
        r.until !== null && r.until <= clock ? { ...r, status: 'dirty', look: null, until: null } : r,
      )
      const selected = waiting.some((g) => g.id === state.selected) ? state.selected : (waiting[0]?.id ?? null)
      const over = clock >= NIGHT_LENGTH || (!arrivals.length && !waiting.length)
      const pops = state.pops.filter((p) => clock - p.at < POP_TIME)
      return { ...state, clock, arrivals, queue: waiting, rooms, selected, lost, note, streak, pops, phase: over ? 'done' : 'open' }
    }

    case 'select':
      return { ...state, selected: action.id }

    case 'bell':
      if (state.phase !== 'open' || !state.perks.bell || state.bellUsed) return state
      return {
        ...state,
        bellUsed: true,
        queue: state.queue.map((g) => ({ ...g, patience: Math.min(g.max, g.patience + BELL_TIME) })),
        note: 'Ding! Everyone in line will wait a little longer.',
      }

    case 'cleanAll': {
      if (state.phase !== 'open' || !state.perks.clean || state.cleanUsed) return state
      const dirty = state.rooms.filter((r) => r.status === 'dirty').length
      if (!dirty) return { ...state, note: 'Nothing to clean yet. Save it for later.' }
      return {
        ...state,
        cleanUsed: true,
        cleaned: state.cleaned + dirty,
        rooms: state.rooms.map((r) => (r.status === 'dirty' ? { ...r, status: 'vacant' } : r)),
        note: 'Every dirty room is clean.',
      }
    }

    case 'room': {
      if (state.phase !== 'open') return state
      const room = state.rooms[action.id]
      const setRoom = (changes) => state.rooms.map((r, i) => (i === action.id ? { ...r, ...changes } : r))

      if (room.status === 'dirty') {
        return { ...state, cleaned: state.cleaned + 1, rooms: setRoom({ status: 'vacant' }), note: `Room ${room.number} is clean.` }
      }
      const refuse = (note) => ({ ...state, note, refused: { id: action.id, at: state.clock } })
      if (room.status === 'occupied') return refuse(`Someone is asleep in ${room.number}.`)

      let guest = state.queue.find((g) => g.id === state.selected)
      if (!guest) return state
      if (!suits(guest, room)) {
        const other = state.perks.match && state.queue.find((g) => suits(g, room))
        if (!other) return { ...refuse(`${guest.name} asked for: ${describeWish(guest).toLowerCase()}.`), streak: 0 }
        guest = other
      }

      const queue = state.queue.filter((g) => g !== guest)
      const streak = state.streak + 1
      const base = guest.vip ? 120 : guest.wish === 'any' ? 40 : 60
      const pay = base + streakBonus(streak) + (state.perks.tips ? 5 : 0) + (state.owned.includes('tipjar') ? 5 : 0)
      return {
        ...state,
        queue,
        selected: queue.some((g) => g.id === state.selected) ? state.selected : (queue[0]?.id ?? null),
        rooms: setRoom({ status: 'occupied', look: guest.look, until: state.clock + guest.stay }),
        money: state.money + pay,
        served: state.served + 1,
        streak,
        bestStreak: Math.max(streak, state.bestStreak),
        pops: [...state.pops, { id: guest.id, room: action.id, text: `+$${pay}`, at: state.clock }],
        note: `${guest.name} paid $${pay} for ${room.number}.`,
      }
    }
    default:
      return state
  }
}
