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
const fadeIn = 1.3
const musicLevel = 0.16

let context: AudioContext | undefined
let renderedLoop: Promise<AudioBuffer> | undefined
let playing: { source: AudioBufferSourceNode; volume: GainNode; startedAt: number } | undefined
let requestId = 0

async function renderLoop() {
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

export async function setAmbientMusic(enabled: boolean): Promise<boolean> {
  const request = ++requestId
  if (!enabled) {
    if (context && playing) {
      const { source, volume, startedAt } = playing
      const now = context.currentTime
      const currentLevel = musicLevel * Math.min(1, (now - startedAt) / fadeIn)
      volume.gain.cancelScheduledValues(now)
      volume.gain.setValueAtTime(currentLevel, now)
      volume.gain.linearRampToValueAtTime(0, now + 0.28)
      source.stop(now + 0.29)
      playing = undefined
    }
    return false
  }
  if (playing) return true
  if (!window.AudioContext || !window.OfflineAudioContext) return false

  try {
    context ??= new AudioContext()
    // Resume during the button gesture, before waiting for the generated loop.
    const resumed = context.resume()
    renderedLoop ??= renderLoop().catch(error => {
      renderedLoop = undefined
      throw error
    })
    const [, buffer] = await Promise.all([resumed, renderedLoop])
    if (request !== requestId) return true

    const source = context.createBufferSource()
    const volume = context.createGain()
    const now = context.currentTime
    source.buffer = buffer
    source.loop = true
    source.loopStart = loopDuration
    source.loopEnd = loopDuration * 2
    volume.gain.setValueAtTime(0, now)
    volume.gain.linearRampToValueAtTime(musicLevel, now + fadeIn)
    source.connect(volume).connect(context.destination)
    source.onended = () => {
      source.disconnect()
      volume.disconnect()
    }
    source.start(now, loopDuration)
    playing = { source, volume, startedAt: now }
    return true
  } catch {
    return request !== requestId
  }
}
