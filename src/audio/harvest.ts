// A short, filtered rustle of dry stalks, separate from the music channel.
let ctx: AudioContext | undefined
export function prepareEffect() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
  } catch {
    /* The harvest still works without Web Audio. */
  }
}
export function rustle(menu = false) {
  if (!ctx) return
  const buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * (menu ? 0.135 : 0.42)), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) {
    const u = i / data.length
    data[i] =
      (menu ? 0.65 : 1) *
      (Math.random() * 2 - 1) *
      Math.sin(Math.PI * u) ** 2 *
      (0.12 + 0.05 * Math.sin(u * 19))
  }
  const noise = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(menu ? 750 : 3400, ctx.currentTime)
  filter.frequency.exponentialRampToValueAtTime(menu ? 2100 : 680, ctx.currentTime + (menu ? 0.13 : 0.4))
  noise.buffer = buffer
  noise.connect(filter).connect(ctx.destination)
  noise.start()
}
export function releaseEffect() {
  void ctx?.close()
  ctx = undefined
}
