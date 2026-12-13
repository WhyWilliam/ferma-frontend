import { Counter } from './Catalog'
import { useState } from 'react'
import { progression } from '../GAME_CONFIG'
import { levelProgress } from '../game/systems'
import { Icon } from './Icon'

const portrait = import.meta.env.BASE_URL + 'ui/farmer.jpg'
const choices = progression.levels

function Portrait({ frame }: { frame: string }) {
  return (
    <span className="portrait" style={{ backgroundColor: frame }}>
      <img alt="" src={portrait} draggable={false} width="64" height="64" />
    </span>
  )
}

function Star({ level }: { level: number }) {
  return (
    <span className="star">
      <Icon name="star" size={44} />
      <b>{level}</b>
    </span>
  )
}

export function Player({ xp, open, motion }: { motion: boolean; xp: number; open: () => void }) {
  const current = levelProgress(xp)
  const fraction = current.goal === null ? 1 : current.value / current.goal
  return (
    <button className="player" aria-label={'Уровень ' + current.level + '. Всего опыта ' + xp} onClick={open}>
      <Portrait frame={current.frame} />
      <span className="experience">
        <Star level={current.level} />
        <span className="xpTrack">
          <span className="xpFill" style={{ width: 100 * fraction + '%' }} />
          <strong data-testid="xp">
            {current.goal === null ? (
              'Макс.'
            ) : (
              <>
                <Counter key={current.level} value={current.value} motion={motion} group={false} /> /{' '}
                {current.goal}
              </>
            )}
          </strong>
        </span>
      </span>
    </button>
  )
}

export function LevelInfo({ xp, all, more }: { xp: number; all: boolean; more: () => void }) {
  const s = levelProgress(xp)
  if (all)
    return (
      <div className="ladder">
        {choices.map(({ frame, name, xp: threshold }, i) => (
          <div className={s.level === i + 1 ? 'rank current' : 'rank'} key={name}>
            <Star level={i + 1} />
            <span className="swatch" style={{ backgroundColor: frame }} />
            <b>{name}</b>
            <span>{threshold} опыта</span>
            {s.level > i ? <i aria-label="Открыто" className="check" /> : <Icon name="lock" size={20} />}
          </div>
        ))}
      </div>
    )
  return (
    <div className="levelInfo">
      <Portrait frame={s.frame} />
      <h3>Уровень {s.level}</h3>
      <div>Рамка «{s.name}»</div>
      <p>
        Всего опыта <strong>{xp}</strong>
      </p>
      <div className="earning">
        <Icon name="wheat" size={37} />
        Сбор одной грядки <b>+{progression.wheatXp}</b>
        <Icon name="star" size={23} />
      </div>
      <p>
        {s.goal === null ? (
          'Все рамки открыты'
        ) : (
          <>
            До уровня {s.level + 1} осталось <b>{s.remaining}</b> опыта
          </>
        )}
      </p>
      <button className="primary" onClick={more}>
        Все уровни
      </button>
    </div>
  )
}

export function LevelUp({ xp }: { xp: number }) {
  const s = levelProgress(xp)
  return (
    <div className="levelUp" role="status">
      <Portrait frame={s.frame} />
      <span>
        <b>Новый уровень {s.level}!</b>Открыта рамка «{s.name}»
      </span>
      <Star level={s.level} />
    </div>
  )
}

const key = 'apple-meadow.display'
const options = { markers: 'Метки грядок', rewards: 'Подсказки о сборе', motion: 'Анимации интерфейса' }
type Display = Record<keyof typeof options, boolean>
export function useDisplay() {
  const [values, set] = useState<Display>(() => {
    const defaults = { markers: true, rewards: true, motion: true }
    try {
      return { ...defaults, ...JSON.parse(localStorage.getItem(key) ?? '{}') }
    } catch {
      return defaults
    }
  })
  function toggle(option: keyof Display) {
    const next = { ...values, [option]: !values[option] }
    set(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      /* Keep the session preference. */
    }
  }
  return { values, toggle }
}

export function Settings({ values, toggle }: ReturnType<typeof useDisplay>) {
  return (
    <div className="settings">
      {(Object.keys(options) as (keyof Display)[]).map((option) => (
        <button key={option} role="switch" aria-checked={values[option]} onClick={() => toggle(option)}>
          {options[option]}
          <span />
        </button>
      ))}
    </div>
  )
}
