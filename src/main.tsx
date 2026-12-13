import { Hud } from './ui/Hud'
import { Session } from './game/session'
import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { startGame } from './engine/game'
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
        <Hud session={session.current!} reset={() => game.current?.reset()} />
      )}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<Farm />)
