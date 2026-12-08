import { renderPhonk } from './phonk'

export const musicModes = ['Peace', 'Phonk'] as const
export type MusicMode = typeof musicModes[number]

// A slow, overlapping D minor progression voiced like a soft electric piano and pad.
const chords = [
  [50, 57, 60, 64, 65],
  [46, 53, 57, 60, 62],
  [43, 50, 53, 57, 58],
  [45, 52, 55, 59, 60],
]
const chordDuration = 5.5
const loopDuration = chords.length * chordDuration
const sampleRate = 22050
const levels: Record<MusicMode, number> = { Peace: 0.16, Phonk: 0.19 }
const switchingFade = 0.18

const loops = new Map<MusicMode, Promise<AudioBuffer>>()
let context: AudioContext | undefined
let background: GainNode | undefined
let ducked = false
let requestId = 0
let nextStart = 0
let playing: {
  mode: MusicMode
  source: AudioBufferSourceNode
  volume: GainNode
  start: number
  fade: number
} | undefined

async function renderPeace() {
  // Render a lead-in cycle so the pad tails already overlap at the loop boundary.
  const render = new OfflineAudioContext(1, sampleRate * loopDuration * 2, sampleRate)
  const filter = render.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1050
  filter.Q.value = 0.45
  filter.connect(render.destination)
  const piano = render.createPeriodicWave(
    new Float32Array(5),
    Float32Array.of(0, 1, 0.19, 0.08, 0.025),
  )

  for (let bar = 0; bar < chords.length * 2; bar++) {
    const chord = chords[bar % chords.length]
    chord.forEach((midi, index) => {
      const frequency = 440 * 2 ** ((midi - 69) / 12)
      const start = bar * chordDuration + index * 0.075
      const pad = render.createOscillator()
      pad.type = 'sine'
      pad.frequency.value = frequency
      const swell = render.createGain()
      swell.gain.setValueAtTime(0, start)
      swell.gain.linearRampToValueAtTime(index === 0 ? 0.075 : 0.036, start + 1.55)
      swell.gain.linearRampToValueAtTime(0, start + chordDuration + 1.45)
      pad.connect(swell).connect(filter)
      pad.start(start)
      pad.stop(start + chordDuration + 1.5)

      if (index === 0) return
      const key = render.createOscillator()
      key.setPeriodicWave(piano)
      key.frequency.value = frequency
      const decay = render.createGain()
      const strike = start + 0.32 + index * 0.21
      decay.gain.setValueAtTime(0, strike)
      decay.gain.linearRampToValueAtTime(0.037, strike + 0.09)
      decay.gain.exponentialRampToValueAtTime(0.0001, strike + 2.55)
      decay.gain.linearRampToValueAtTime(0, strike + 2.6)
      key.connect(decay).connect(filter)
      key.start(strike)
      key.stop(strike + 2.6)
    })
  }
  const buffer = await render.startRendering()
  const samples = buffer.getChannelData(0)
  const cycleLength = sampleRate * loopDuration
  const blendLength = Math.round(sampleRate * 0.08)
  // Match the waveform entering the loop to prevent a click on each repeat.
  for (let index = 0; index < blendLength; index++) {
    const from = cycleLength - blendLength + index
    const to = from + cycleLength
    const mix = (index + 1) / blendLength
    samples[to] = samples[to] * (1 - mix) + samples[from] * mix
  }
  return buffer
}

function loadLoop(mode: MusicMode) {
  const existing = loops.get(mode)
  if (existing) return existing
  const rendered = (mode === 'Peace' ? renderPeace() : renderPhonk(sampleRate)).catch(error => {
    loops.delete(mode)
    throw error
  })
  loops.set(mode, rendered)
  return rendered
}

export function setMusicDucking(active: boolean) {
  ducked = active
  if (!context || !background) return
  const now = context.currentTime
  background.gain.cancelScheduledValues(now)
  background.gain.setTargetAtTime(active ? 0.24 : 1, now, active ? 0.035 : 0.21)
}

function retireTrack(now: number, duration: number) {
  if (!playing) return
  const { mode, source, volume, start, fade } = playing
  volume.gain.cancelScheduledValues(now)
  if (now < start) {
    // A rapid second switch can replace a track that is still queued.
    source.stop(now)
  } else {
    volume.gain.setValueAtTime(levels[mode] * Math.min(1, (now - start) / fade), now)
    volume.gain.linearRampToValueAtTime(0, now + duration)
    source.stop(now + duration)
    nextStart = Math.max(nextStart, now + duration)
  }
  playing = undefined
}

export async function setAmbientMusic(enabled: boolean, mode: MusicMode = 'Peace'): Promise<boolean> {
  const request = ++requestId
  if (!enabled) {
    if (context) retireTrack(context.currentTime, 0.28)
    return false
  }
  if (playing?.mode === mode) return true
  if (!window.AudioContext || !window.OfflineAudioContext) return false

  try {
    context ??= new AudioContext()
    // Resume during the button gesture, before waiting for the generated loop.
    const resumed = context.resume()
    const loop = loadLoop(mode)
    void loadLoop(mode === 'Peace' ? 'Phonk' : 'Peace').catch(() => {})
    const [, buffer] = await Promise.all([resumed, loop])
    if (request !== requestId) return true

    if (!background) {
      background = context.createGain()
      background.gain.value = ducked ? 0.24 : 1
      background.connect(context.destination)
    }
    const now = context.currentTime
    const switching = Boolean(playing)
    retireTrack(now, switchingFade)
    const start = Math.max(now, nextStart)
    const fade = switching ? switchingFade : mode === 'Peace' ? 1.3 : 0.3
    const source = context.createBufferSource()
    const volume = context.createGain()
    source.buffer = buffer
    source.loop = true
    source.loopStart = mode === 'Peace' ? loopDuration : 0
    source.loopEnd = buffer.duration
    volume.gain.setValueAtTime(0, start)
    volume.gain.linearRampToValueAtTime(levels[mode], start + fade)
    source.connect(volume).connect(background)
    source.onended = () => {
      source.disconnect()
      volume.disconnect()
    }
    source.start(start, source.loopStart)
    playing = { mode, source, volume, start, fade }
    return true
  } catch {
    if (request !== requestId) return true
    if (context) retireTrack(context.currentTime, switchingFade)
    return false
  }
}
