// Stars, money and ranks. No React in here.
import { NAMES, SETTER, START } from './checkState.js'

export const LEVEL_COUNT = 12
export const STAR_PAY = 50

export const NEW_GAME = {
  level: 0,
  unlocked: 0,
  done: {}, // levels finished since they were last replayed
  stars: {}, // best stars for each level
  help: {}, // 0 none, 1 used a hint, 2 had the answer filled in
  money: 0,
  owned: [],
  sound: true,
  work: {}, // code and step for each lesson on nights two and three
  roomsCode: '',
  propsCode: Array(6).fill('<Room number={101} wallpaper="rose" />').join('\n'),
  lesson: { step: 0, start: '"vacant"', names: 'let status', assign: 'status = next;' }, // lesson 3, a piece at a time
  hotelRooms: null, // the last set of rooms that passed lesson 2
  win: null,
}

export function restore(saved) {
  const game = { ...NEW_GAME, ...saved, win: null }
  if (saved && !saved.stars) {
    // A save from when the game was one night long. Anyone who finished lesson 3 keeps the finished code.
    if (game.unlocked > 2 && game.lesson.step < 4) game.lesson = { step: 4, start: START, names: NAMES, assign: SETTER }
    game.stars = {}
    game.done = {}
    for (let i = 0; i < game.unlocked; i++) {
      game.stars[i] = 3
      game.done[i] = true
    }
    game.money = game.unlocked * 3 * STAR_PAY
  }
  return game
}

export const lessonStars = (help = 0) => 3 - help
export const totalStars = (game) => Object.values(game.stars).reduce((a, b) => a + b, 0)

const RANKS = [[0, 'Trainee'], [6, 'Bellhop'], [14, 'Receptionist'], [24, 'Manager'], [33, 'Owner']]
export const rankFor = (stars) => RANKS.findLast(([need]) => stars >= need)[1]

// Finishing a level again only pays for stars you didn't have yet. Rush earnings always count.
export function finish(game, level, stars, earned = 0, extra) {
  const before = game.stars[level] ?? 0
  const best = Math.max(before, stars)
  const pay = (best - before) * STAR_PAY
  const next = {
    ...game,
    ...extra,
    stars: { ...game.stars, [level]: best },
    done: { ...game.done, [level]: true },
    unlocked: Math.max(game.unlocked, Math.min(level + 1, LEVEL_COUNT - 1)),
    money: game.money + pay + earned,
  }
  const rank = rankFor(totalStars(next))
  next.win = { level, stars, pay, earned, first: before === 0, promoted: rank !== rankFor(totalStars(game)) ? rank : null }
  return next
}

// Puts one level back to its starting code. Stars, money and later levels stay.
export function replay(game, level) {
  const reset = {
    0: { roomsCode: NEW_GAME.roomsCode },
    1: { propsCode: NEW_GAME.propsCode },
    2: { lesson: NEW_GAME.lesson },
  }[level]
  return {
    ...game,
    ...reset,
    level,
    win: null,
    done: { ...game.done, [level]: false },
    help: { ...game.help, [level]: 0 },
    work: { ...game.work, [level]: undefined },
  }
}
