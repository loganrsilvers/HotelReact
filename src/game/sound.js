// Every sound is made from plain tones, so there are no audio files to load.
let audio
let enabled = true

export function setSound(on) { enabled = on }

function tone(freq, at, length, { type = 'triangle', volume = 0.12, to } = {}) {
  const start = audio.currentTime + at
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (to) osc.frequency.exponentialRampToValueAtTime(to, start + length)
  gain.gain.setValueAtTime(volume, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(gain).connect(audio.destination)
  osc.start(start)
  osc.stop(start + length)
}

const SOUNDS = {
  good: () => { tone(523, 0, 0.14); tone(784, 0.09, 0.22) },
  bad: () => tone(220, 0, 0.2, { to: 150, volume: 0.1 }),
  bell: () => { tone(1568, 0, 0.9, { type: 'sine' }); tone(3136, 0, 0.5, { type: 'sine', volume: 0.05 }) },
  coin: () => { tone(988, 0, 0.08, { type: 'square', volume: 0.05 }); tone(1319, 0.07, 0.24, { type: 'square', volume: 0.05 }) },
  clean: () => tone(400, 0, 0.16, { to: 900, type: 'sine', volume: 0.08 }),
  leave: () => { tone(330, 0, 0.18); tone(247, 0.15, 0.3) },
  alarm: () => [0, 0.12, 0.24].forEach((t) => tone(1175, t, 0.09, { type: 'square', volume: 0.03 })),
  click: () => tone(180, 0, 0.06, { type: 'square', volume: 0.06 }),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, i === 3 ? 0.6 : 0.2)),
}

export function play(name) {
  if (!enabled) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume()
    SOUNDS[name]()
  } catch { /* no sound on this device: the game doesn't need it */ }
}
