import BuildRooms from './BuildRooms.jsx'
import NumberDoors from './NumberDoors.jsx'
import OpenRooms from './OpenRooms.jsx'
import RingBell from './RingBell.jsx'
import HangSigns from './HangSigns.jsx'
import GuestList from './GuestList.jsx'
import FrontDesk from './FrontDesk.jsx'
import WakeUpCalls from './WakeUpCalls.jsx'
import MainPower from './MainPower.jsx'
import Rush from './Rush.jsx'

// The game, in order. Four levels a night, and every night ends in a rush.
// `power` is what finishing a lesson adds to later rushes (see POWERS in Rush.jsx).
export const LEVELS = [
  { name: 'Build the rooms', teaches: 'Components', Level: BuildRooms },
  { name: 'Number the doors', teaches: 'Props', Level: NumberDoors },
  { name: 'Open for guests', teaches: 'State', Level: OpenRooms },
  { name: 'The rush', shift: 0, Level: Rush },
  { name: 'Ring the bell', teaches: 'Events', Level: RingBell, power: 'bell' },
  { name: 'Hang the signs', teaches: 'Conditional rendering', Level: HangSigns, power: 'glow' },
  { name: 'Sort the luggage', teaches: 'Lists and keys', Level: GuestList, power: 'tips' },
  { name: 'The second rush', shift: 1, Level: Rush },
  { name: 'Run the front desk', teaches: 'Lifting state up', Level: FrontDesk, power: 'match' },
  { name: 'Set the wake-up calls', teaches: 'Effects and cleanup', Level: WakeUpCalls, power: 'early' },
  { name: 'Wire the main power', teaches: 'Context', Level: MainPower, power: 'clean' },
  { name: 'The grand opening', shift: 2, Level: Rush },
]
export const NIGHTS = ['Night one', 'Night two', 'Night three']
