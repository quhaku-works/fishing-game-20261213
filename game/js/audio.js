let context
export function pluck(hz,muted) {
  if(muted||!window.AudioContext)return
  context??=new AudioContext()
  const note=context.createOscillator(),gain=context.createGain()
  note.frequency.value=hz
  note.type='triangle'
  gain.gain.setValueAtTime(.16,context.currentTime)
  gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.3)
  note.connect(gain).connect(context.destination)
  note.start()
  note.stop(context.currentTime+.32)
}
