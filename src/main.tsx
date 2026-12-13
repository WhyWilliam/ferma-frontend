import { Hud } from './ui/Hud'
import { Session } from './game/session'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { startGame } from './engine/game'
import { Music } from './audio/Music'
import './style.css'
import { connectTelegram } from './telegram'

connectTelegram()

function Farm() {
  const session = useRef<Session | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useRef<ReturnType<typeof startGame> | null>(null)
  const [message, setMessage] = useState('Загружаем ферму…')
  useEffect(() => {
    try {
      session.current = new Session()
      game.current = startGame(canvas.current!, session.current, () => setMessage(''), setMessage)
    } catch (error) {
      console.error(error)
      if (!session.current) {
        setMessage(
          'Для сохранения прогресса нужен доступ к локальному хранилищу. Проверь настройки браузера и обнови страницу.',
        )
        return
      }
      setMessage('Для просмотра фермы нужен браузер с поддержкой WebGL 2.')
    }
    return () => game.current?.dispose()
  }, [])
  return (
    <main>
      <canvas
        ref={canvas}
        aria-label="Карта фермы. Перетаскивайте для обзора, меняйте масштаб колесом или двумя пальцами."
      />
      {message ? (
        <div role="status">{message}</div>
      ) : (
        <>
          <Music />
          <button
            className="camera"
            aria-label="Вернуть исходный вид"
            title="Вернуть исходный вид"
            onClick={() => game.current?.reset()}
          >
            <svg
              viewBox="0 0 48 48"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                d="M5 15V9Q5 5 9 5H15M33 5H39Q43 5 43 9V15M43 33V39Q43 43 39 43H33M15 43H9Q5 43 5 39V33"
                stroke="#925427"
                strokeWidth="4"
              />
              <path d="M13 21L24 12L35 21V36H13Z" stroke="#894620" strokeWidth="2.5" fill="#ffbf3e" />
              <path d="M20 36V26H28V36" fill="#99522c" />
              <path d="M9 22L24 9L39 22L36 26L24 16L12 26Z" stroke="#8f3821" strokeWidth="2" fill="#f45326" />
            </svg>
          </button>
          <Hud session={session.current!} />
        </>
      )}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<Farm />)
