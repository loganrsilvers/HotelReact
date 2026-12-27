import { Fragment, useState } from 'react'
import { Code, EditLine, Goals, Hints, Message } from './Panel.jsx'
import { tidy } from '../game/checkLessons.js'

/*
  Runs a lesson made of small steps. A step is either something to do in the
  hotel, or one blank to fill in:

    { goal, guide }                                             do something; the level calls advance()
    { goal, guide, slot, check, answer, hints, good, onGood, onBad }   fill in code[slot]

  `initial` holds what each blank says before the player changes it.
*/
export function useSteps({ steps, initial = {}, work, onWork, onPass, start }) {
  const step = work?.step ?? 0
  const code = { ...initial, ...work?.code }
  const [message, setMessage] = useState(start ? { kind: '', text: start } : null)
  const current = steps[step]

  const say = (text, kind = '') => setMessage({ kind, text })
  function advance(text, changes = {}) {
    setMessage(text ? { kind: 'good', text } : null)
    onWork({ step: step + 1, code: { ...code, ...changes } })
    if (step + 1 === steps.length) onPass()
  }
  function run() {
    const typed = code[current.slot]
    const problem = current.check(typed)
    if (problem) {
      say(problem, 'bad')
      current.onBad?.(typed)
    } else {
      advance(current.good, { [current.slot]: tidy(typed) })
      current.onGood?.()
    }
  }
  const type = (value) => onWork({ step, code: { ...code, [current.slot]: value } })

  return { steps, step, current, code, message, say, advance, run, type }
}

// `code` lists the lines to show: plain strings, or { slot, before, after } for a blank.
// `from` and `until` limit a line to certain steps.
export function LessonPanel({ title, lesson, code, done, readout, passed, onNext, nextLabel }) {
  const { steps, step, current, message, run, type } = lesson
  const lines = code.filter((l) => typeof l === 'string' || (step >= (l.from ?? 0) && step < (l.until ?? Infinity)))

  return (
    <div className="panel">
      <h2>{title}</h2>
      <Goals current={step} goals={steps.map((s, i) => [s.goal, i < step])} />
      <Message message={message} />
      <div className="guide">{current ? current.guide : done}</div>
      {readout}
      <div className="code">
        {lines.map((line, i) => {
          if (typeof line === 'string') return <Code key={i}>{line || ' '}</Code>
          if (line.text !== undefined) return <Code key={i}>{line.text}</Code>
          const { slot, before = '', after = '' } = line
          return (
            <Fragment key={slot}>
              {current?.slot === slot
                ? <EditLine label={current.goal} before={before} after={after} value={lesson.code[slot]} onChange={type} onRun={run} focus={step > 0} />
                : <Code>{before + lesson.code[slot] + after}</Code>}
            </Fragment>
          )
        })}
      </div>
      <div className="actions">
        {current?.slot && <button type="button" className="main" onClick={run}>Run code</button>}
        {passed && <button type="button" className="next" onClick={onNext}>{nextLabel}</button>}
      </div>
      {current?.slot && <Hints key={step} hints={current.hints} onAnswer={() => type(current.answer)} />}
    </div>
  )
}

// A wall switch in the lobby.
export function WallSwitch({ on, label, onFlip }) {
  return (
    <button type="button" className={`wall-switch ${on ? 'on' : ''}`} role="switch" aria-checked={on} onClick={onFlip}>
      <span className="lever" aria-hidden="true" />
      {label}
    </button>
  )
}
