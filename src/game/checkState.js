// Checks the pieces the player edits in lesson 3, one piece per step.
// Each check returns null when the piece is right, or a sentence saying what to change.

import { tidy } from './checkLessons.js'

export const START = 'useState("vacant")'
export const NAMES = 'const [status, setStatus]'
export const SETTER = 'setStatus(next);'

// The name the player gave the setter: setStatus, unless they chose another.
export const setterName = (names) => names.match(/,\s*(\w+)\s*\]/)?.[1] ?? 'setStatus'

// Step 2: let status = ______;
export function checkStart(code) {
  const typed = tidy(code)
  if (/^(let|var|const)\s*[[{]/.test(typed)) {
    return 'You’re a step ahead. In this box, write only the part after the equals sign: useState("vacant").'
  }
  const value = typed.replace(/^(?:(?:let|var|const)\s+)?status\s*=\s*/, '')

  if (/occupied|dirty/.test(value)) {
    return 'This line only sets how a room starts out, and rooms start vacant. Clicking changes it later. Keep "vacant" and wrap it: useState("vacant").'
  }
  if (/^(["'`]?)vacant\1$/.test(value)) {
    return 'That’s still a plain value. Put useState( in front of "vacant" and ) after it.'
  }
  if (!/useState/.test(value)) {
    return /use\s*state/i.test(value)
      ? 'Check the spelling and capitals: it’s one word, useState, with a capital S.'
      : 'Put useState( in front of "vacant" and ) after it.'
  }
  if (/^(?:React\.)?useState\s*\(\s*(["'`])vacant\1\s*\)$/.test(value)) return null
  if (/^(?:React\.)?useState\s*\(\s*\)$/.test(value)) return 'Rooms need a starting value. Put "vacant" between the parentheses.'
  if (/\(\s*vacant\s*\)/.test(value)) return 'Put quotes around "vacant". Without them, JavaScript looks for a variable with that name.'
  if (!/\(/.test(value) || !/\)$/.test(value)) return 'useState needs parentheses around the starting value: useState("vacant").'
  return 'Close. It should read useState("vacant").'
}

// Step 3: ______ = useState("vacant");
export function checkNames(code) {
  const names = tidy(code).replace(/\s*=\s*((React\.)?useState\s*\(.*\))?$/, '')

  if (/^(?:(?:let|var|const)\s+)?status(\s*=.*)?$/.test(names)) {
    return 'That’s one name for two things. Put two names in square brackets: [status, setStatus].'
  }
  if (/\{|\(/.test(names)) return 'Use square brackets here: [status, setStatus].'
  if (!/^(let|const)\b/.test(names)) {
    return /^\[/.test(names) ? 'The names are there. Put the word const in front of them.' : 'Start with const, then two names in square brackets: [status, setStatus].'
  }
  if (!/\[.*\]/.test(names)) return 'Put both names inside square brackets: [status, setStatus].'
  if (!/,/.test(names)) return 'Put a comma between two names: [status, setStatus].'
  const good = names.match(/^(?:let|const)\s*\[\s*([A-Za-z_$]\w*)\s*,\s*([A-Za-z_]\w*)\s*\]$/)
  if (!good) return 'Close. It should read const [status, setStatus].'
  if (good[1] !== 'status') {
    return good[2] === 'status'
      ? 'Swap the names. The value always comes first and the function second.'
      : `The door reads a value called status, but you named it ${good[1]}.`
  }
  if (good[2] === 'status') return 'The two names have to be different. Call the second one setStatus.'
  return null
}

// Step 4: the line inside handleClick
export function checkSetter(code, setter = 'setStatus') {
  const line = tidy(code)

  if (/^status\s*=/.test(line)) {
    return `That changes status without telling React, so the sign stays stuck. Don’t use an equals sign here. Call the function: ${setter}(next).`
  }
  if (new RegExp(`^${setter}\\s*=`).test(line)) {
    return `${setter} is a function, so use parentheses instead of an equals sign: ${setter}(next).`
  }
  const call = line.match(/^(\w+)\s*\(\s*(.*?)\s*\)$/)
  if (!call) return `Write the function’s name, then the new value in parentheses: ${setter}(next).`
  if (call[1] !== setter) return `There’s nothing called ${call[1]} here. You named your function ${setter}.`
  if (/^(["'`])\w+\1$/.test(call[2])) {
    return `That’s the right way to change it. But ${call[2]} would be the answer on every click. Use next, which already holds whichever status comes next.`
  }
  if (call[2] !== 'next') return `Put next between the parentheses. It already holds the new status: ${setter}(next).`
  return null
}
