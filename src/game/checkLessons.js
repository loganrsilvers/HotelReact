// Checks for the lessons on nights two and three. Each takes the code the player
// typed for one blank and returns null when it's right, or a sentence on what to change.

export const tidy = (code) => code.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").trim().replace(/\s*;$/, '')
const squash = (code) => tidy(code).replace(/\s+/g, ' ')

// <Bell onClick={______} />
export function checkRing(code) {
  const c = squash(code)
  if (/^(\(\s*\)|\w+) ?=> ?ringBell\(\)$/.test(c) || c === 'ringBell') return null
  if (!c) return 'Write the name of the function the bell should run: ringBell.'
  if (/^ringBell\(\)$/.test(c)) return 'Ding! You heard that before anyone touched the bell. The parentheses run the function right away. Hand over just its name: ringBell.'
  if (/^["'`]/.test(c)) return 'Quotes make it text, and text can’t ring a bell. Use the function’s name without quotes.'
  if (/^\{/.test(c)) return 'The curly braces are already there. Type only ringBell.'
  if (/^ringbell$/i.test(c)) return 'Check the capitals: ringBell, with a capital B.'
  return 'The function above is called ringBell. Type that name, with no parentheses.'
}

// <Guest name="Ada" onClick={______} />
export function checkCall(code) {
  const c = squash(code)
  if (/^(\(\s*\)|\w+) ?=> ?callGuest\( ?(["'`])Ada\2 ?\)$/.test(c)) return null
  if (/^callGuest\(/.test(c)) return 'That calls Ada right now, before anyone clicks. Put () => in front, so it waits.'
  if (/^callGuest$/.test(c)) return 'callGuest needs to know who to call. Write () => callGuest("Ada").'
  if (/=>/.test(c) && /callGuest\( ?\)/.test(c)) return 'Put a name between the parentheses: callGuest("Ada").'
  if (/=>/.test(c) && /callGuest\( ?Ada ?\)/.test(c)) return 'Ada is text, so she needs quotes: callGuest("Ada").'
  if (/=>/.test(c) && /callGuest\(/.test(c)) return 'Wrong guest. This one is "Ada", with a capital A.'
  if (/=>/.test(c)) return 'The arrow is right. After it, write callGuest("Ada").'
  return 'Start with () => and then the call: () => callGuest("Ada").'
}

// {______}  shows <Tag /> only when status is `value`
export const checkSign = (value, tag) => (code) => {
  const c = squash(code)
  const answer = `status === "${value}" && <${tag} />`
  const test = `\\(? ?status ?={2,3} ?(["'\`])${value}\\1 ?\\)?`
  if (new RegExp(`^${test} ?&& ?<${tag} ?/>$`).test(c)) return null
  if (new RegExp(`^${test} ?\\? ?<${tag} ?/> ?: ?null$`).test(c)) return null
  if (!c || new RegExp(`^<${tag} ?/>$`).test(c)) return `Put the condition in front of the sign: ${answer}`
  if (/^if\b/.test(c)) return 'An if can’t go inside JSX braces. Use && instead. It means "if this is true, show that".'
  if (/^\{/.test(c)) return 'The curly braces are already there, so type only what goes inside them.'
  if (/status ?= ?[^=]/.test(c) && !/==/.test(c)) return 'One equals sign changes a value. To compare, use three: status === '+`"${value}".`
  if (new RegExp(`={2,3} ?${value}`).test(c)) return `Put quotes around "${value}", because it’s text.`
  if (/={2,3} ?["'`]/.test(c) && !new RegExp(`["'\`]${value}["'\`]`).test(c)) return `This sign is for rooms that are "${value}".`
  if (/[^&]&[^&]/.test(c)) return 'You need two of them: &&.'
  if (!/&&|\?/.test(c)) return `Join the condition and the sign with &&: ${answer}`
  if (!new RegExp(`<${tag} ?/>`).test(c)) return `After && comes the sign to show: <${tag} />.`
  return `Close. It should read ${answer}`
}

// <Guest ______ />
export function checkGuestName(code) {
  const c = squash(code)
  if (/^name ?= ?\{ ?guest\.name ?\}$/.test(c)) return null
  if (/^name ?= ?["'`]guest\.name["'`]$/.test(c)) return 'Quotes make that the literal words "guest.name". Use curly braces for a value: name={guest.name}.'
  if (/^name ?= ?["'`{]/.test(c) && !/guest/.test(c)) return 'That gives every guest the same name. Each turn through the list, guest is a different person, so use {guest.name}.'
  if (/^name ?= ?\{ ?guest ?\}$/.test(c)) return 'guest is the whole booking. You only want the name from it: guest.name.'
  if (/^name ?= ?guest/.test(c) || /^\{ ?guest\.name ?\}$/.test(c)) return 'Nearly. A prop is written name={guest.name}, with curly braces around the value.'
  if (/guests\.name/.test(c)) return 'guests is the whole list. One person from it is guest, without the s.'
  return 'Swap the quoted name for the one in the booking: name={guest.name}.'
}

// <Guest key={______} name={guest.name} />
export function checkKey(code) {
  const c = squash(code)
  if (/^(?:String\()?guest\.id\)?$/.test(c)) return null
  if (!c) return 'Pick something from the booking that no other guest has.'
  if (c === 'guest.name') return 'There are two guests called Ada, so their luggage would still get mixed up. Use something only one guest has: guest.id.'
  if (/^(index|i)$/.test(c)) return 'A place in line isn’t a person. When the first guest leaves, everyone’s number changes. Use guest.id.'
  if (/random/i.test(c)) return 'A new key every time makes React throw every guest out and start over. Use one that stays the same: guest.id.'
  if (c === 'guest') return 'A key has to be a number or some text, not the whole booking. Use guest.id.'
  if (/^["'`]/.test(c)) return 'That gives every guest the same key. Each needs a different one: guest.id, with no quotes.'
  if (/^key ?=|^\{/.test(c)) return 'key={ } is already there. Type only guest.id.'
  if (/^id$/.test(c) || /guests\.id/.test(c)) return 'The id belongs to one guest: guest.id.'
  return 'Each booking has an id that no one else shares. Use guest.id.'
}

// const [open, setOpen] = useState(false);
export function checkOpenState(code) {
  const c = squash(code)
  if (/^(const|let) \[ ?open ?, ?setOpen ?\] ?= ?(React\.)?useState\( ?false ?\)$/.test(c)) return null
  if (!c) return 'You wrote a line like this for the rooms. This time the names are open and setOpen, and it starts as false.'
  if (!/useState/.test(c)) return 'This line needs useState, spelled with a capital S.'
  if (!/\[.*\]/.test(c)) return 'useState gives back two things, so name both in square brackets: [open, setOpen].'
  if (!/^(const|let) /.test(c)) return 'Start the line with const.'
  if (!/\[ ?open ?, ?setOpen ?\]/.test(c)) return 'Name them open and setOpen, in that order, so the rest of the code can find them.'
  if (/useState\( ?\)/.test(c)) return 'Give it a starting value. The hotel starts closed, so use false.'
  if (/["'`]false["'`]/.test(c)) return 'No quotes around false. "false" in quotes is text, and React treats any text as a yes.'
  if (/true/.test(c)) return 'The hotel starts closed, so begin with false.'
  if (!/=/.test(c)) return 'Put an equals sign between the names and useState(false).'
  return 'Close. It should read const [open, setOpen] = useState(false);'
}

const props = (code) => {
  const found = {}
  const rest = squash(code).replace(/(\w+) ?= ?\{ ?([^}]*?) ?\}/g, (_, key, value) => { found[key] = value; return '' }).trim()
  return { found, rest }
}

// <Sign ______ />
export function checkSignProp(code) {
  const { found, rest } = props(code)
  if (!rest && found.open === 'open' && Object.keys(found).length === 1) return null
  if (rest === 'open') return 'On its own, open means open={true}, so the sign would always be lit. Pass the value: open={open}.'
  if (/["'`]/.test(rest)) return 'Quotes would send the word instead of the value. Use curly braces: open={open}.'
  if (found.open === 'true' || found.open === 'false') return 'That never changes. Pass the state itself: open={open}.'
  if (found.setOpen) return 'The sign only shows the value, so it doesn’t need setOpen. Pass open={open}.'
  return 'Pass the value down as a prop, the way you passed number to a Room: open={open}.'
}

// <Switch ______ />
export function checkSwitchProps(code) {
  const { found, rest } = props(code)
  if (!rest && found.open === 'open' && found.setOpen === 'setOpen' && Object.keys(found).length === 2) return null
  if (/^setOpen\(/.test(found.setOpen ?? '')) return 'Leave off the parentheses. You’re handing the function over, not calling it: setOpen={setOpen}.'
  if (/["'`]/.test(rest)) return 'Use curly braces for both, not quotes: open={open} setOpen={setOpen}.'
  if (found.open === 'open' && !found.setOpen) return 'Good start. The switch also has to change the value, so pass setOpen={setOpen} as well.'
  if (found.setOpen === 'setOpen' && !found.open) return 'The switch also needs to know which way it’s pointing. Pass open={open} as well.'
  return 'Pass both props: open={open} setOpen={setOpen}.'
}

// useEffect(() => { ______ }, []);
export function checkStartAlarm(code) {
  const c = squash(code)
  if (/^(const|let|var) alarm ?= ?startAlarm\( ?number ?\)$/.test(c)) return null
  if (/^startAlarm\( ?number ?\)$/.test(c)) return 'That starts it, but you’ll need to find this alarm again later. Save it: const alarm = startAlarm(number);'
  if (/startAlarm\( ?\)/.test(c)) return 'Which room should it ring in? Put number between the parentheses.'
  if (/startAlarm\( ?["'`\d]/.test(c)) return 'Use the number prop, without quotes, so that it works for every room.'
  if (/^alarm ?=/.test(c)) return 'Put const in front to make a new name.'
  if (/^(const|let|var) (\w+) ?= ?startAlarm\( ?number ?\)$/.test(c)) return 'That works, but call it alarm so the next step can find it.'
  if (/startalarm/i.test(c) && !/startAlarm/.test(c)) return 'Check the capitals: startAlarm, with a capital A.'
  return 'Call startAlarm(number) and save what it gives back: const alarm = startAlarm(number);'
}

// return () => ______;
export function checkStopAlarm(code) {
  const c = squash(code)
  if (/^stopAlarm\( ?alarm ?\)$/.test(c)) return null
  if (/=>|^return/.test(c)) return 'return () => is already there. Type only stopAlarm(alarm).'
  if (/^stopAlarm$/.test(c)) return 'Call it, and say which alarm to stop: stopAlarm(alarm).'
  if (/^stopAlarm\( ?\)$/.test(c)) return 'Which alarm? You saved it as alarm, so pass that: stopAlarm(alarm).'
  if (/^stopAlarm\(/.test(c)) return 'Pass the alarm you saved on the line above: stopAlarm(alarm).'
  if (/startAlarm/.test(c)) return 'That would set another one. The opposite is stopAlarm(alarm).'
  return 'Turn off the alarm you saved: stopAlarm(alarm).'
}

// const power = ______;
export function checkReadPower(code) {
  const c = squash(code).replace(/^const power ?= ?/, '')
  if (/^(React\.)?useContext\( ?Power ?\)$/.test(c)) return null
  if (/^(true|false|on)$/.test(c)) return c === 'on' ? 'on lives up in Hotel, and Room can’t see it. Read it through the context: useContext(Power).' : 'That’s fixed for good, so the room never hears about the breaker. Use useContext(Power).'
  if (/^Power$/.test(c)) return 'Power is the channel. To listen to it, write useContext(Power).'
  if (/^useContext\( ?\)$/.test(c)) return 'Listen to what? Put Power between the parentheses.'
  if (/^useContext\( ?["'`]/.test(c)) return 'Power is a name in the code, not text, so leave off the quotes.'
  if (/^useContext\( ?power ?\)$/.test(c)) return 'Check the capitals: the context is Power, with a capital P.'
  if (/^usecontext/i.test(c)) return 'It’s spelled useContext, followed by (Power).'
  return 'Read the value with useContext(Power).'
}

// <Power value={______}>
export function checkGivePower(code) {
  const c = squash(code)
  if (c === 'on') return null
  if (/^(true|false)$/.test(c)) return 'That never changes, whatever the breaker does. Use the state from the line above: on.'
  if (/^["'`]/.test(c)) return 'Quotes make it text. Use on by itself.'
  if (/^setOn/.test(c)) return 'setOn changes the power. The rooms need the value itself: on.'
  return 'Send the breaker’s state to every room: on.'
}
