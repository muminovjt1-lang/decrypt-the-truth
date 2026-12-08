const beat = 60 / 135
const step = beat / 4
const bars = 4

const melody = [
  [[0, 74], [3, 77], [6, 74], [8, 81], [11, 77], [14, 72]],
  [[0, 70], [3, 74], [6, 77], [8, 79], [10, 77], [14, 74]],
  [[0, 67], [3, 70], [6, 74], [8, 77], [11, 74], [14, 72]],
  [[0, 69], [3, 72], [6, 76], [8, 81], [11, 76], [14, 73], [15, 72]],
]
const bass = [
  [[0, 38], [4, 38], [8, 38], [12, 36]],
  [[0, 34], [4, 34], [8, 34], [12, 36]],
  [[0, 31], [4, 31], [8, 31], [12, 34]],
  [[0, 33], [4, 33], [8, 33], [12, 36]],
]
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

export async function renderPhonk(sampleRate: number) {
  const length = Math.round(bars * 4 * beat * sampleRate)
  const render = new OfflineAudioContext(1, length, sampleRate)
  const compressor = render.createDynamicsCompressor()
  compressor.threshold.value = -16
  compressor.ratio.value = 3
  compressor.attack.value = 0.004
  compressor.release.value = 0.09
  compressor.connect(render.destination)

  const noise = render.createBuffer(1, Math.ceil(0.2 * sampleRate), sampleRate)
  const samples = noise.getChannelData(0)
  let seed = 6697
  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    samples[i] = seed / 2147483648 - 1
  }
  const bellWave = render.createPeriodicWave(new Float32Array(6), Float32Array.of(0, 1, 0, 0.26, 0, 0.09))
  const bassWave = render.createPeriodicWave(new Float32Array(4), Float32Array.of(0, 1, 0.23, 0.08))

  function envelope(time: number, peak: number, attack: number, duration: number) {
    const gain = render.createGain()
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(peak, time + attack)
    gain.gain.exponentialRampToValueAtTime(0.00015, time + duration)
    gain.gain.linearRampToValueAtTime(0, time + duration + 0.004)
    return gain
  }

  function drumNoise(time: number, frequency: number, peak: number, duration: number, type: BiquadFilterType) {
    const source = render.createBufferSource()
    source.buffer = noise
    const filter = render.createBiquadFilter()
    filter.type = type
    filter.frequency.value = frequency
    filter.Q.value = 0.7
    const gain = envelope(time, peak, 0.002, duration)
    source.connect(filter).connect(gain).connect(compressor)
    source.start(time)
    source.stop(time + duration + 0.005)
  }

  for (let bar = 0; bar < bars; bar++) {
    const start = bar * 4 * beat
    for (const position of bar % 2 === 0 ? [0, 4, 7, 8, 12] : [0, 4, 8, 10, 12, 15]) {
      const time = start + position * step
      const kick = render.createOscillator()
      kick.frequency.setValueAtTime(137, time)
      kick.frequency.exponentialRampToValueAtTime(47, time + 0.085)
      const gain = envelope(time, 0.38, 0.004, 0.165)
      kick.connect(gain).connect(compressor)
      kick.start(time)
      kick.stop(time + 0.17)
    }
    for (const position of [4, 12]) {
      const time = start + position * step
      drumNoise(time, 2100, 0.49, 0.14, 'bandpass')
      const snap = render.createOscillator()
      snap.type = 'triangle'
      snap.frequency.setValueAtTime(205, time)
      snap.frequency.exponentialRampToValueAtTime(123, time + 0.06)
      const gain = envelope(time, 0.16, 0.002, 0.075)
      snap.connect(gain).connect(compressor)
      snap.start(time)
      snap.stop(time + 0.08)
    }
    for (const position of [0, 2, 4, 6, 8, 10, 12, 14]) {
      drumNoise(start + position * step, 7100, position % 4 === 2 ? 0.22 : 0.105, position === 6 ? 0.08 : 0.043, 'highpass')
    }
    if (bar % 2) {
      for (const position of [13, 14.5, 15]) drumNoise(start + position * step, 7600, 0.15, 0.029, 'highpass')
    }
    for (const [position, note] of bass[bar]) {
      const time = start + position * step + 0.045
      const oscillator = render.createOscillator()
      oscillator.setPeriodicWave(bassWave)
      oscillator.frequency.setValueAtTime(hz(note) * 1.035, time)
      oscillator.frequency.exponentialRampToValueAtTime(hz(note), time + 0.08)
      const gain = envelope(time, 0.29, 0.018, 0.365)
      oscillator.connect(gain).connect(compressor)
      oscillator.start(time)
      oscillator.stop(time + 0.37)
    }
    for (const [position, note] of melody[bar]) {
      const time = start + position * step
      const gain = envelope(time, position === 0 ? 0.23 : 0.18, 0.004, position === 15 ? 0.075 : 0.17)
      const filter = render.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 4200
      gain.connect(filter).connect(compressor)
      for (const ratio of [1, 1.483]) {
        const oscillator = render.createOscillator()
        oscillator.setPeriodicWave(bellWave)
        oscillator.frequency.value = hz(note) * ratio
        oscillator.connect(gain)
        oscillator.start(time)
        oscillator.stop(time + 0.18)
      }
    }
  }

  const buffer = await render.startRendering()
  // Quiet the final few milliseconds of the last drum tail at the loop boundary.
  const data = buffer.getChannelData(0)
  const tail = Math.round(sampleRate * 0.008)
  for (let i = 0; i < tail; i++) data[length - tail + i] *= 1 - (i + 1) / tail
  return buffer
}
