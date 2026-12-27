import { createContext } from 'react'

// What any part of the hotel might need: decorations the player owns, and a way
// to report that they used a hint (1) or had the answer filled in (2).
export const GameContext = createContext({ owned: [], onHelp: () => {} })
