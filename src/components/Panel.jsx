import { useContext, useEffect, useState } from 'react'
import { GameContext } from '../game/GameContext.js'
import { play } from '../game/sound.js'

export function Code({ children }) {
  return <pre className="static">{children}</pre>
}

// An editable stretch of code that grows with its contents. Ctrl/Cmd+Enter runs it.
export function Edit({ label, value, onChange, onRun }) {
  return (
    <textarea
      className="edit"
      aria-label={label}
      value={value}
      rows={value.split('\n').length}
      wrap="off"
      spellCheck="false"
      autoCapitalize="off"
      autoCorrect="off"
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault()
          onRun()
        }
      }}
    />
  )
}

// One line of code where only the middle can be edited. Enter runs it.
export function EditLine({ label, before = '', after = '', value, onChange, onRun, focus }) {
  return (
    <div className="edit-line">
      <span>{before}</span>
      <input
        aria-label={label}
        value={value}
        style={{ width: `calc(${Math.max(value.length, 8) + 1}ch + 14px)` }}
        autoFocus={focus}
        spellCheck="false"
        autoCapitalize="off"
        autoCorrect="off"
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') onRun() }}
      />
      <span>{after}</span>
    </div>
  )
}

// `current` is the index of the step to point at, for lessons done in order.
export function Goals({ goals, current }) {
  return (
    <ul className="goals">
      {goals.map(([text, done], i) => (
        <li key={text} className={done ? 'done' : i === current ? 'current' : ''} aria-current={i === current ? 'step' : undefined}>
          <span aria-hidden="true">{done ? '✓' : ''}</span>
          {text}
          {done && <span className="sr"> (done)</span>}
        </li>
      ))}
    </ul>
  )
}

export function Message({ message }) {
  useEffect(() => {
    if (message?.kind) play(message.kind)
  }, [message])

  return (
    <p className={`message ${message?.kind ?? ''}`} role="status">
      {message?.text}
    </p>
  )
}

export function Hints({ hints, onAnswer }) {
  const [shown, setShown] = useState(0)
  const { onHelp } = useContext(GameContext)
  return (
    <div className="hints">
      {hints.slice(0, shown).map((hint) => <p key={hint}>{hint}</p>)}
      {shown < hints.length ? (
        <button type="button" className="quiet" onClick={() => { setShown(shown + 1); onHelp(1) }}>
          {shown ? 'Another hint' : 'Give me a hint (costs a star)'}
        </button>
      ) : (
        <button type="button" className="quiet" onClick={() => { onAnswer(); onHelp(2) }}>Fill in the answer</button>
      )}
    </div>
  )
}
