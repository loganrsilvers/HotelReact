import { useCallback, useEffect, useMemo, useState } from 'react'
import Shop from './components/Shop.jsx'
import TopBar from './components/TopBar.jsx'
import Win from './components/Win.jsx'
import { GameContext } from './game/GameContext.js'
import { finish, lessonStars, NEW_GAME, replay, restore } from './game/progress.js'
import { play, setSound } from './game/sound.js'
import { LEVELS } from './levels/index.js'

const SAVE_KEY = 'hotel-react-night-one'

function load() {
  try {
    return restore(JSON.parse(localStorage.getItem(SAVE_KEY)))
  } catch {
    return NEW_GAME
  }
}

export default function App() {
  const [game, setGame] = useState(load)
  const [run, setRun] = useState(0) // goes up to rebuild a level from scratch
  const [shopping, setShopping] = useState(false)
  const { level, owned } = game

  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(game))
    } catch { /* private browsing: play on without saving */ }
  }, [game])
  useEffect(() => setSound(game.sound), [game.sound])

  const set = useCallback((changes) => setGame((g) => ({ ...g, ...changes })), [])
  const setLesson = useCallback((changes) => setGame((g) => ({ ...g, lesson: { ...g.lesson, ...changes } })), [])
  const onHelp = useCallback((amount) => setGame((g) => ({ ...g, help: { ...g.help, [g.level]: Math.max(g.help[g.level] ?? 0, amount) } })), [])
  const pass = useCallback((extra) => setGame((g) => (g.done[g.level] ? { ...g, ...extra } : finish(g, g.level, lessonStars(g.help[g.level]), 0, extra))), [])
  const finishRush = useCallback((stars, earned) => setGame((g) => finish(g, g.level, stars, earned)), [])

  const goTo = (i) => set({ level: i, win: null })
  const again = () => { setGame((g) => replay(g, g.level)); setRun(run + 1) }
  const buy = (item) => {
    play('coin')
    setGame((g) => (g.owned.includes(item.id) || g.money < item.price ? g : { ...g, money: g.money - item.price, owned: [...g.owned, item.id] }))
  }

  const { Level, shift } = LEVELS[level]
  const common = {
    passed: Boolean(game.done[level]),
    onNext: () => goTo(level + 1),
    nextLabel: LEVELS[level + 1]?.name,
    hotelRooms: game.hotelRooms,
    onPass: () => pass(),
  }
  const own = {
    0: { code: game.roomsCode, onCode: (roomsCode) => set({ roomsCode }) },
    1: { code: game.propsCode, onCode: (propsCode) => set({ propsCode }), onPass: (hotelRooms) => pass({ hotelRooms }) },
    2: { lesson: game.lesson, onLesson: setLesson },
  }[level] ?? (shift === undefined
    ? { work: game.work[level], onWork: (work) => setGame((g) => ({ ...g, work: { ...g.work, [level]: work } })) }
    : {
        shift, owned, best: game.stars[level] ?? 0, onFinish: finishRush,
        perks: Object.fromEntries(LEVELS.flatMap((l, i) => (l.power && game.stars[i] ? [[l.power, true]] : []))),
      })

  const context = useMemo(() => ({ owned, onHelp }), [owned, onHelp])

  return (
    <GameContext value={context}>
      <main>
        <TopBar
          game={game} onLevel={goTo} onShop={() => setShopping(true)} onSound={() => set({ sound: !game.sound })} onReplay={again}
          onRestart={() => { if (confirm('Start the whole game over? Your code, stars and money will be cleared.')) { setGame({ ...NEW_GAME, sound: game.sound }); setRun(run + 1) } }}
        />
        <div className="stage" key={`${run}-${level}`}>
          <Level {...common} {...own} />
        </div>
        {shopping && <Shop money={game.money} owned={owned} onBuy={buy} onClose={() => setShopping(false)} />}
        {game.win && <Win key={game.win.level} win={game.win} onNext={() => goTo(game.win.level + 1)} onReplay={again} onClose={() => set({ win: null })} />}
      </main>
    </GameContext>
  )
}
