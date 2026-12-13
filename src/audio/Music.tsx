import { useEffect, useRef, useState } from 'react'

const preference = 'apple-meadow.music'
function isEnabled() {
  try {
    return localStorage.getItem(preference) !== 'off'
  } catch {
    return true
  }
}

export function useMusic() {
  const [enabled, setEnabled] = useState(isEnabled)
  const [failed, setFailed] = useState(false)
  const media = useRef<HTMLAudioElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const action = useRef<() => void>(() => {})

  useEffect(() => {
    const track = media.current!
    let context: AudioContext | undefined
    let allowed = isEnabled(),
      started = false,
      attempt = 0,
      retry = false
    const events = new AbortController()
    const { signal } = events
    function pause() {
      attempt++
      track.pause()
      if (context?.state === 'running') void context.suspend().catch(() => {})
    }
    function play() {
      if (!allowed || document.hidden || !started) return
      if (!track.paused && context?.state === 'running') return
      const id = ++attempt
      function unavailable() {
        if (attempt !== id) return
        pause()
        retry = true
        setFailed(true)
      }
      try {
        if (!context) {
          context = new AudioContext()
          const volume = context.createGain()
          volume.gain.value = 0.46
          context.createMediaElementSource(track).connect(volume).connect(context.destination)
        }
        if (track.error) track.load()
        // Both calls must originate in the same gesture for mobile browsers.
        Promise.all([context.resume(), track.play()])
          .then(() => {
            if (attempt === id) {
              retry = false
              setFailed(false)
            }
          })
          .catch(unavailable)
      } catch {
        unavailable()
      }
    }
    function interact(event: Event) {
      if (toggle.current?.contains(event.target as Node)) return
      if (!started || context?.state !== 'running' || track.paused) {
        started = true
        play()
      }
    }
    action.current = () => {
      started = true
      allowed = !allowed || retry
      retry = false
      setEnabled(allowed)
      setFailed(false)
      try {
        localStorage.setItem(preference, allowed ? 'on' : 'off')
      } catch {
        /* Storage may be disabled in WebView. */
      }
      if (allowed) play()
      else pause()
    }
    document.addEventListener('pointerdown', interact, { signal })
    document.addEventListener('pointerup', interact, { signal })
    document.addEventListener('keydown', interact, { signal })
    document.addEventListener('click', interact, { signal })
    document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()), { signal })
    window.addEventListener('pagehide', pause, { signal })
    window.addEventListener('pageshow', play, { signal })
    return () => {
      events.abort()
      pause()
      void context?.close().catch(() => {})
    }
  }, [])
  const label = failed ? 'Повторить запуск музыки' : enabled ? 'Выключить музыку' : 'Включить музыку'
  return {
    audio: <audio ref={media} loop preload="none" src={import.meta.env.BASE_URL + 'audio/tea-for-two.mp3'} />,
    control: (
      <button
        className="music"
        ref={toggle}
        aria-pressed={enabled && !failed}
        aria-label={label}
        title={label}
        onClick={() => action.current()}
      >
        <span>Музыка</span>
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          fill="#65ad36"
          stroke="#325f21"
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d="M17 33V11L39 6V29C39 37 25 39 25 31C25 27 30 24 35 25V15L21 18V34C21 42 6 45 6 37C6 32 12 30 17 33Z" />
          <path d="M20 13L36 9.5" stroke="#c6eb61" strokeWidth="2" />
          {(!enabled || failed) && (
            <>
              <path d="M7 6L41 42" stroke="#fff2da" strokeWidth="9" />
              <path d="M7 6L41 42" stroke="#bc3820" strokeWidth="5" />
            </>
          )}
        </svg>
      </button>
    ),
  }
}
