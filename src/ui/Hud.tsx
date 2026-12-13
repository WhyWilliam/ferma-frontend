import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { balance as cfg, beds } from '../GAME_CONFIG'
import type { Session } from '../game/session'
import {
  growth,
  stage,
  timer,
  readyBeds,
  inventory,
  levelProgress,
  maximum,
  type FarmState,
  type Action,
} from '../game/systems'
import { prepareEffect, rustle, releaseEffect } from '../audio/harvest'
import { Icon } from './Icon'
import { Music } from '../audio/Music'
import { Player, LevelInfo, LevelUp, Settings, useDisplay } from './Player'
import './hud.css'
import './screen.css'

type Panel = 'barn' | 'buy' | 'sell' | 'level' | 'ranks' | 'settings' | number | null
const count = (n: number) => n.toLocaleString('ru-RU')
function Bar({ value }: { value: number }) {
  return (
    <span className="track">
      <span style={{ width: Math.min(100, value * 100) + '%' }} />
    </span>
  )
}

function Mark({ id, p, selected }: { id: number; p: number; selected: boolean }) {
  return (
    <div
      id={'bed-' + id}
      className={'pin' + (selected ? ' picked' : '')}
      data-stage={stage(p)}
      data-mode="tiny"
    >
      {p >= 0 && (
        <div className={'marker' + (p === 1 ? ' ripe' : '')}>
          <Icon name="wheat" size={20} />
          <span className="pinText">{p === 1 ? 'Готово!' : timer(p)}</span>
          {p < 1 && <Bar value={p} />}
        </div>
      )}
    </div>
  )
}

function Market({
  state,
  buy,
  open,
  act,
}: {
  state: FarmState
  buy: boolean
  open: (p: Panel) => void
  act: (a: Action) => Promise<boolean>
}) {
  const [raw, set] = useState('1')
  const [pending, lock] = useState(false)
  const unlock = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(unlock.current), [])
  async function confirm() {
    if (!valid || pending) return
    lock(true)
    if (await act({ kind: 'trade', buy, amount })) set('1')
    unlock.current = window.setTimeout(() => lock(false), 330)
  }
  const amount = Number(raw),
    max = maximum(state, buy),
    price = buy ? cfg.buyPrice : cfg.sellPrice
  const valid = Number.isSafeInteger(amount) && amount > 0 && amount <= max
  const reason =
    max === 0
      ? !buy
        ? 'На складе нет пшеницы'
        : inventory.space(state.stock) === 0
          ? 'Склад заполнен'
          : 'Недостаточно монет'
      : !valid
        ? 'Выбери от 1 до ' + max + ' шт.'
        : ''
  const step = (d: number) => set(String(Math.max(1, Math.min(max, amount + d))))
  return (
    <>
      <div className="awning" aria-hidden="true">
        {Array.from({ length: 11 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="tabs">
        <button aria-pressed={buy} onClick={() => open('buy')}>
          Купить
        </button>
        <button aria-pressed={!buy} onClick={() => open('sell')}>
          Продать
        </button>
      </div>
      <div className="product">
        <Icon name="wheat" size={70} />
        <div>
          <h3>Пшеница</h3>
          <span>На складе: {state.stock.wheat}</span>
        </div>
        <div className="price">
          <strong>
            <Icon name="coin" size={25} />
            {price}
          </strong>
          за 1 шт.
        </div>
      </div>
      <div className="quantity">
        <button aria-label="Уменьшить" disabled={amount <= 1 || !max} onClick={() => step(-1)}>
          −
        </button>
        <input
          aria-label="Количество"
          inputMode="numeric"
          pattern="[0-9]*"
          value={raw}
          maxLength={6}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            if (/^\d*$/.test(e.target.value)) set(e.target.value)
          }}
        />
        <button aria-label="Увеличить" disabled={amount >= max} onClick={() => step(1)}>
          +
        </button>
        <button disabled={!max} onClick={() => set(String(max))}>
          Максимум
        </button>
      </div>
      <div className="total">
        {reason ? (
          <span className="warning">{reason}</span>
        ) : (
          <>
            Итого{' '}
            <strong>
              <Icon name="coin" size={28} />
              {count(price * amount)}
            </strong>
          </>
        )}
      </div>
      <button className="primary" disabled={!valid || pending} onClick={confirm}>
        {buy ? 'Купить' : 'Продать'} {valid ? amount + ' шт.' : ''}
      </button>
      <button className="back" onClick={() => open('barn')}>
        Перейти на склад
      </button>
    </>
  )
}

function Store({ state, open }: { state: FarmState; open: (p: Panel) => void }) {
  const used = inventory.used(state.stock)
  return (
    <>
      <div className="capacity">
        Заполнено{' '}
        <strong>
          {used} / {cfg.capacity}
        </strong>
      </div>
      <Bar value={used / cfg.capacity} />
      {used === 0 ? (
        <div className="empty">
          <Icon name="box" size={90} />
          <h3>Здесь будет твой урожай</h3>
        </div>
      ) : (
        <div className="product">
          <Icon name="wheat" size={68} />
          <h3>Пшеница</h3>
          <strong className="stock">{state.stock.wheat} шт.</strong>
        </div>
      )}
      <button className="primary" onClick={() => open(used ? 'sell' : 'buy')}>
        <Icon name="shop" size={34} />
        На рынок
      </button>
    </>
  )
}

function fly(ids: number[]) {
  const target = document.getElementById('storage')!.getBoundingClientRect()
  ids.forEach((id, i) => {
    const el = document.getElementById('bed-' + id)!
    const grain = document.querySelector('.actions .harvest svg')?.cloneNode(true) as SVGElement | undefined
    if (!grain) return
    const x = +el.dataset.x!,
      y = +el.dataset.y!
    const flight = document.createElement('span')
    flight.className = 'flight'
    flight.style.left = x + 'px'
    flight.style.top = y + 'px'
    flight.appendChild(grain)
    document.body.appendChild(flight)
    const dx = target.x + 6 - x,
      dy = target.y + 5 - y
    const anim = flight.animate(
      [
        { transform: 'scale(.4)' },
        { transform: 'translate(0,-29px) scale(1.7)', offset: 0.33 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.8)', opacity: 0 },
      ],
      { duration: 880, delay: i * 65, easing: 'ease-in-out', fill: 'both' },
    )
    anim.onfinish = () => flight.remove()
  })
}

export function Hud({ session, reset }: { session: Session; reset: () => void }) {
  const state = useSyncExternalStore(session.subscribe, session.get)
  const display = useDisplay()
  const preferences = useRef(display.values)
  useEffect(() => {
    preferences.current = display.values
  }, [display.values])
  const [promotion, setPromotion] = useState<number | null>(null)
  const promotionTimer = useRef<number | undefined>(undefined)
  const [panel, setPanel] = useState<Panel>(null),
    [now, tick] = useState(Date.now)
  const [notice, setNotice] = useState('')
  const timeout = useRef<number | undefined>(undefined),
    busy = useRef(false),
    lastCut = useRef(-Infinity)
  const open = (p: Panel) => {
    session.selected = typeof p === 'number' ? p : null
    setPanel(p)
  }
  const notify = (text: string) => {
    setNotice(text)
    clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setNotice(''), 2250)
  }
  async function act(a: Action) {
    if (busy.current) return false
    busy.current = true
    if (a.kind === 'harvest' && session.get().effects) prepareEffect()
    try {
      const { collected, state: next, earned } = await session.apply(a)
      tick(Date.now())
      if (a.kind === 'plant' || a.kind === 'harvest') open(null)
      if (a.kind === 'harvest' && collected.length) {
        if (preferences.current.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          fly(collected)
        lastCut.current = performance.now()
        if (next.effects) rustle()
        const partial = collected.length < a.ids.length
        if (levelProgress(next.xp).level > levelProgress(next.xp - earned).level) {
          clearTimeout(promotionTimer.current)
          setPromotion(next.xp)
          promotionTimer.current = window.setTimeout(() => setPromotion(null), 3100)
        }
        if (preferences.current.rewards || partial)
          notify(
            '+' +
              collected.length * cfg.wheatYield +
              ' пшеницы · +' +
              earned +
              ' опыта' +
              (partial ? ' · Склад заполнен' : ''),
          )
      }

      if (a.kind === 'trade')
        notify(a.buy ? 'Куплено: ' + a.amount + ' шт.' : '+' + a.amount * cfg.sellPrice + ' монет')
      if (a.kind === 'effects') notify(next.effects ? 'Звуки включены' : 'Звуки выключены')
      return true
    } catch (error) {
      notify(
        error instanceof DOMException
          ? 'Не удалось сохранить. Проверь свободное место.'
          : (error as Error).message,
      )
      return false
    } finally {
      busy.current = false
    }
  }
  function choose(id: number) {
    const p = growth(session.get().planted[id], Date.now())
    if (p === 1) void act({ kind: 'harvest', ids: [id] })
    else if (performance.now() - lastCut.current > 400) open(id)
  }
  useEffect(() => {
    session.pick = (target) => {
      if (typeof target === 'number') choose(target)
      else open(target)
    }
    const refresh = () => {
      if (!document.hidden) {
        session.refresh()
        tick(Date.now())
      }
    }
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') open(null)
    }
    let lastTick = Date.now()
    const timerId = setInterval(() => {
      if (document.hidden) return
      if (session.get().planted.some((t) => t !== null && growth(t, lastTick) < 1)) {
        lastTick = Date.now()
        tick(lastTick)
      }
    }, 250)
    window.addEventListener('keydown', close)
    window.addEventListener('storage', refresh)
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timerId)
      clearTimeout(timeout.current)
      clearTimeout(promotionTimer.current)
      session.pick = undefined
      window.removeEventListener('keydown', close)
      window.removeEventListener('storage', refresh)
      window.removeEventListener('pageshow', refresh)
      document.removeEventListener('visibilitychange', refresh)
      releaseEffect()
    }
  }, [session])
  const ready = readyBeds(state, now),
    used = inventory.used(state.stock)
  const bare = state.planted.findIndex(
    (v, i) => v === null && (beds[i].initial === 'empty' || state.cleared[i]),
  )
  const empty = bare >= 0 ? bare : state.planted.indexOf(null)
  const field = typeof panel === 'number',
    market = panel === 'buy' || panel === 'sell'
  const p = field ? growth(state.planted[panel], now) : -1
  const cost = cfg.plantCost
  const title = field
    ? 'Грядка ' + (panel + 1)
    : market
      ? 'Рынок'
      : panel === 'settings'
        ? 'Настройки'
        : panel === 'level'
          ? 'Мой уровень'
          : panel === 'ranks'
            ? 'Уровни фермы'
            : 'Склад'
  return (
    <div className="hud" data-motion={display.values.motion} data-markers={display.values.markers}>
      <Player xp={state.xp} open={() => open('level')} />
      <header className="resources">
        <div className="wallet" aria-label="Баланс">
          <Icon name="coin" size={43} />
          <b data-testid="coins">{count(state.coins)}</b>
        </div>
        <div id="storage" aria-label="Заполненность склада">
          <Icon name="barn" size={44} />
          <span>
            <b>
              {used} / {cfg.capacity}
            </b>
            <Bar value={used / cfg.capacity} />
          </span>
        </div>
      </header>
      <div className="rail leftRail">
        <button aria-label="Настройки" title="Настройки" onClick={() => open('settings')}>
          <Icon name="settings" />
        </button>
        <button aria-label="Уровни фермы" title="Уровни фермы" onClick={() => open('ranks')}>
          <Icon name="trophy" />
        </button>
      </div>
      <div className="rail rightRail">
        <button
          className="camera"
          aria-label="Вернуть исходный вид"
          title="Вернуть исходный вид"
          onClick={reset}
        >
          <Icon name="camera" />
        </button>
        <Music />
        <button
          className="audioBtn"
          aria-label={state.effects ? 'Выключить звуки' : 'Включить звуки'}
          aria-pressed={state.effects}
          onClick={() => act({ kind: 'effects' })}
        >
          <Icon name={state.effects ? 'sound' : 'mute'} size={27} />
        </button>
      </div>
      {beds.map((_, id) => (
        <Mark key={id} id={id} p={growth(state.planted[id], now)} selected={panel === id} />
      ))}
      <nav className="actions">
        <button className="marketBtn" onClick={() => open('buy')}>
          <Icon name="shop" size={45} />
          Рынок
        </button>
        <button className="marketBtn" onClick={() => open('barn')}>
          <Icon name="barn" size={45} />
          Склад
        </button>
        <button className="primary" disabled={empty < 0} onClick={() => open(empty)}>
          <Icon name="sprout" size={32} />
          Посадить
        </button>
        <button
          className="primary harvest"
          disabled={!ready.length}
          onClick={() => act({ kind: 'harvest', ids: ready })}
        >
          <Icon name="wheat" size={31} />
          Собрать <b>{ready.length}</b>
        </button>
        <button
          className="marketBtn locked"
          disabled
          title="Стройка пока недоступна"
          aria-label="Стройка пока недоступна"
        >
          <Icon name="plan" size={45} />
          Стройка
          <span>
            <Icon name="lock" size={20} />
          </span>
        </button>
      </nav>
      {panel !== null && (
        <div
          className={'overlay ' + (field ? 'field' : '')}
          onClick={(e) => {
            if (e.target === e.currentTarget) open(null)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialogTitle"
            className={'panel ' + (market ? 'market' : '')}
            key={field ? 'field' : market ? 'market' : 'barn'}
          >
            <div className="title">
              <h2 id="dialogTitle">{title}</h2>
              <button className="close" aria-label="Закрыть" onClick={() => open(null)}>
                ×
              </button>
            </div>
            {panel === 'settings' ? (
              <Settings {...display} />
            ) : panel === 'level' || panel === 'ranks' ? (
              <LevelInfo xp={state.xp} all={panel === 'ranks'} more={() => open('ranks')} />
            ) : market ? (
              <Market key={panel} state={state} buy={panel === 'buy'} open={open} act={act} />
            ) : panel === 'barn' ? (
              <Store state={state} open={open} />
            ) : (
              <>
                <div className="product">
                  <Icon name="wheat" size={65} />
                  <div>
                    <h3>Пшеница</h3>
                    <span className="stats">
                      <Icon name="time" size={21} />
                      {timer(Math.max(0, p))} <Icon name="wheat" size={21} />× {cfg.wheatYield}
                    </span>
                  </div>
                  <strong className="plotValue">
                    {p < 0 ? (
                      <>
                        <Icon name="coin" size={26} />
                        {cost}
                      </>
                    ) : (
                      Math.floor(p * 100) + '%'
                    )}
                  </strong>
                </div>
                {p < 0 ? (
                  <button
                    className="primary"
                    disabled={state.coins < cost}
                    onClick={() => act({ kind: 'plant', id: panel })}
                  >
                    {state.coins < cost ? 'Недостаточно монет' : 'Посадить за ' + cost}
                    <Icon name="coin" size={27} />
                  </button>
                ) : p === 1 ? (
                  <button className="primary harvest" onClick={() => choose(panel)}>
                    Собрать
                  </button>
                ) : (
                  <>
                    <Bar value={p} />
                    <div className="growing">До сбора {timer(p)}</div>
                  </>
                )}
              </>
            )}
          </section>
        </div>
      )}
      {promotion !== null && panel === null && <LevelUp xp={promotion} />}
      {notice && (
        <div className="toast" role="status" key={notice}>
          {notice}
        </div>
      )}
    </div>
  )
}
