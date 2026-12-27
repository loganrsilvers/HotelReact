// Reads the <Room /> tags a player types and turns them into plain prop objects.
// Nothing the player types is ever executed, so there is nothing to sandbox.

export const MAX_ROOMS = 6
export const WALLPAPERS = ['rose', 'green', 'blue', 'gold']

const fail = (error) => ({ rooms: null, error })

export function parseRooms(source) {
  const rooms = []
  let rest = source.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').trim()

  while (rest) {
    const open = rest.match(/^<\s*([A-Za-z][\w.]*)/)
    if (!open) {
      return fail(`I expected a tag here but found "${rest.split('\n')[0].slice(0, 24)}". Each room is written <Room />.`)
    }
    const name = open[1]
    if (name === 'room') {
      return fail('<room /> with a small r looks like an HTML tag to React. Your own components start with a capital: <Room />.')
    }
    if (name !== 'Room') {
      return fail(`${name} is not defined. The only blueprint you have is Room.`)
    }
    rest = rest.slice(open[0].length)

    const props = {}
    for (;;) {
      rest = rest.trimStart()
      if (rest.startsWith('/>')) {
        rest = rest.slice(2)
        break
      }
      const pair = rest.match(/^>\s*<\/\s*Room\s*>/)
      if (pair) {
        rest = rest.slice(pair[0].length)
        break
      }
      if (!rest || rest[0] === '>' || rest[0] === '<') {
        return fail('One of your tags is never closed. End it with a slash: <Room />.')
      }

      const key = rest.match(/^([A-Za-z_][\w-]*)\s*(=?)\s*/)
      if (!key) return fail(`I can't read "${rest.split('\n')[0].slice(0, 24)}" inside a <Room /> tag.`)
      rest = rest.slice(key[0].length)
      if (!key[2]) {
        props[key[1]] = true
        continue
      }

      const value = rest.match(/^(?:"([^"\n]*)"|'([^'\n]*)'|\{\s*(-?\d+(?:\.\d+)?)\s*\}|\{\s*"([^"\n]*)"\s*\}|\{\s*'([^'\n]*)'\s*\})/)
      if (!value) {
        return fail(
          /^-?\d/.test(rest)
            ? `Numbers need curly braces in JSX: ${key[1]}={${rest.match(/^-?\d+/)[0]}}.`
            : `The value of ${key[1]} isn't finished. Write text as ${key[1]}="blue" and numbers as ${key[1]}={101}.`,
        )
      }
      props[key[1]] = value[3] !== undefined ? Number(value[3]) : (value[1] ?? value[2] ?? value[4] ?? value[5])
      rest = rest.slice(value[0].length)
    }
    rooms.push(props)
    rest = rest.trimStart()
  }

  if (rooms.length > MAX_ROOMS) {
    return fail(`That's ${rooms.length} rooms, and the lot only fits ${MAX_ROOMS}. Remove ${rooms.length - MAX_ROOMS}.`)
  }
  return { rooms, error: null }
}
