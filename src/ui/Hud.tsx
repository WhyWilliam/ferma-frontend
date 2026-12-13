import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { balance as cfg, beds } from '../GAME_CONFIG'
import type { Session } from '../game/session'
import {
  growth,
  stage,
  timer,
  inventory,
  levelProgress,
  maximum,
  type FarmState,
  type Action,
} from '../game/systems'
import { prepareEffect, rustle, releaseEffect } from '../audio/harvest'
import { Icon } from './Icon'
import { useMusic } from '../audio/Music'
import { Player, LevelInfo, LevelUp, Settings, useDisplay } from './Player'
import {
  Counter,
  Picture,
  Construction,
  Premium,
  Purse,
  Soon,
  catalog,
  pending,
  type Future,
  type ShopTab,
} from './Catalog'
import './hud.css'
import './screen.css'
import './catalog.css'

const titles = {
  barn: 'Склад',
  buy: 'Рынок',
  sell: 'Рынок',
  level: 'Мой уровень',
  ranks: 'Уровни фермы',
  settings: 'Настройки',
  build: 'Стройка',
  premium: 'Магазин',
  offers: 'Спецпредложения',
  mail: pending.mail[0],
  tasks: pending.tasks[0],
  achievements: pending.achievements[0],
  friends: pending.friends[0],
  orders: pending.orders[0],
}
type Panel =
  | Future
  | 'build'
  | 'premium'
  | 'offers'
  | 'barn'
  | 'buy'
  | 'sell'
  | 'level'
  | 'ranks'
  | 'settings'
  | number
  | null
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
  act,
  open,
}: {
  state: FarmState
  buy: boolean
  open: (panel: Panel) => void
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
          maxLength={16}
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
    </>
  )
}

function Store({ state, open }: { state: FarmState; open: (p: Panel) => void }) {
  const used = inventory.used(state.stock)
  return (
    <>
      {used === 0 ? (
        <div className="empty">
          <Icon name="box" size={90} />
          <h3>Здесь будет твой урожай</h3>
        </div>
      ) : (
        Object.entries(state.stock)
          .filter(([, n]) => n > 0)
          .map(([item, n]) => (
            <div className="product" key={item}>
              <Icon name={item === 'wheat' ? 'wheat' : 'box'} size={62} />
              <h3>
                {(
                  {
                    wheat: 'Пшеница',
                    milk: 'Молоко',
                    carrot: 'Морковь',
                    eggs: 'Яйца',
                    wool: 'Шерсть',
                  } as Record<string, string>
                )[item] ?? item}
              </h3>
              <strong className="stock">{count(n)} шт.</strong>
            </div>
          ))
      )}
      <button className="primary" onClick={() => open(used ? 'sell' : 'buy')}>
        <Icon name="shop" size={34} />
        На рынок
      </button>
    </>
  )
}

function fly(ids: number[], target: { x: number; y: number }) {
  ids.forEach((id, i) => {
    const el = document.getElementById('bed-' + id)!
    const grain = document.querySelector('.grainSource svg')?.cloneNode(true) as SVGElement | undefined
    if (!grain) return
    const x = +el.dataset.x!,
      y = +el.dataset.y!
    const flight = document.createElement('span')
    flight.className = 'flight'
    flight.style.left = x + 'px'
    flight.style.top = y + 'px'
    flight.appendChild(grain)
    document.body.appendChild(flight)
    const dx = target.x - 15 - x,
      dy = target.y - 15 - y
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
  const music = useMusic()
  const [category, setCategory] = useState<number | null>(null)
  const [tab, setTab] = useState<ShopTab>('Кристаллы')
  const [closing, setClosing] = useState(false)
  const active = useRef<Panel>(null),
    closeTimer = useRef<number | undefined>(undefined)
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
    lastCut = useRef({ id: -1, time: -Infinity })
  function open(p: Panel) {
    if (active.current === p) return
    clearTimeout(closeTimer.current)
    if (p === null && preferences.current.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setClosing(true)
      closeTimer.current = window.setTimeout(() => show(null), 190)
    } else show(p)
  }
  function show(p: Panel) {
    if (p !== null && session.get().effects) {
      prepareEffect()
      rustle(true)
    }
    if (p === 'build') setCategory(null)
    active.current = p
    session.blockMap?.(p !== null)
    session.selected = typeof p === 'number' ? p : null
    setClosing(false)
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
          fly(collected, session.barnPoint)
        lastCut.current = { id: collected[0], time: performance.now() }
        if (next.effects) rustle()
        if (levelProgress(next.xp).level > levelProgress(next.xp - earned).level) {
          clearTimeout(promotionTimer.current)
          setPromotion(next.xp)
          promotionTimer.current = window.setTimeout(() => setPromotion(null), 3100)
        }
        if (preferences.current.rewards)
          notify('+' + collected.length * cfg.wheatYield + ' пшеницы · +' + earned + ' опыта')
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
    else if (lastCut.current.id !== id || performance.now() - lastCut.current.time > 400) open(id)
  }
  useEffect(() => {
    session.pick = (target) => {
      if (active.current !== null) return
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
      clearTimeout(closeTimer.current)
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
  const field = typeof panel === 'number'
  const market = panel === 'buy' || panel === 'sell'
  const shop = panel === 'premium' || panel === 'offers'
  const title = field
    ? 'Грядка ' + (panel + 1)
    : panel === null
      ? ''
      : panel === 'build' && category !== null
        ? catalog[category].title
        : titles[panel]
  const p = field ? growth(state.planted[panel], now) : -1
  const cost = cfg.plantCost
  function enterShop(selected: ShopTab) {
    setTab(selected)
    open('premium')
  }
  return (
    <div className="hud" data-motion={display.values.motion} data-markers={display.values.markers}>
      {music.audio}
      <div inert={panel !== null} className="mapControls">
        <Player xp={state.xp} motion={display.values.motion} open={() => open('level')} />
        <header className="resources">
          <div className="wallet" aria-label="Баланс монет">
            <Icon name="coin" size={40} />
            <b data-testid="coins">
              <Counter value={state.coins} motion={display.values.motion} />
            </b>
            <button aria-label="Магазин монет" onClick={() => enterShop('Монеты')}>
              +
            </button>
          </div>
          <div className="wallet" aria-label="Баланс кристаллов">
            <Icon name="gem" size={40} />
            <b data-testid="crystals">
              <Counter value={state.crystals} motion={display.values.motion} />
            </b>
            <button aria-label="Магазин кристаллов" onClick={() => enterShop('Кристаллы')}>
              +
            </button>
          </div>
        </header>
        <div className="rail leftRail">
          {(['settings', 'mail', 'tasks', 'achievements'] as const).map((page) => (
            <button key={page} title={titles[page]} aria-label={titles[page]} onClick={() => open(page)}>
              <Icon name={page === 'achievements' ? 'trophy' : page} />
            </button>
          ))}
        </div>
        <div className="rail rightRail">
          <button
            className="basket"
            aria-label="Премиальный магазин"
            title="Премиальный магазин"
            onClick={() => enterShop('Кристаллы')}
          >
            <Picture name="basket" />
          </button>
          <button
            className="gift"
            aria-label="Специальные предложения"
            title="Специальные предложения"
            onClick={() => open('offers')}
          >
            <Picture name="gift" />
          </button>
          <button
            className="camera"
            aria-label="Вернуть исходный вид"
            title="Вернуть исходный вид"
            onClick={reset}
          >
            <Icon name="camera" />
          </button>
        </div>
        <nav className="actions">
          <div>
            <button onClick={() => open('buy')}>
              <Picture name="shop" />
              Рынок
            </button>
            <button onClick={() => open('friends')}>
              <Picture name="friends" />
              Друзья
            </button>
          </div>
          <div>
            <button onClick={() => open('orders')}>
              <Picture name="notice" />
              Заказы
            </button>
            <button onClick={() => open('build')}>
              <Picture name="build" />
              Стройка
            </button>
          </div>
        </nav>
      </div>
      {beds.map((_, id) => (
        <Mark key={id} id={id} p={growth(state.planted[id], now)} selected={panel === id} />
      ))}
      <div className="grainSource" aria-hidden="true">
        <Icon name="wheat" size={29} />
      </div>
      {panel !== null && (
        <div
          className={'overlay ' + (field ? 'field ' : '') + (closing ? 'closing' : '')}
          onClick={(e) => {
            if (e.target === e.currentTarget) open(null)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialogTitle"
            className={'panel ' + (market ? 'market' : shop || panel === 'build' ? 'catalog' : '')}
            key={field ? 'field' : market ? 'market' : panel}
          >
            <div className="title">
              {panel === 'build' && category !== null && (
                <button
                  className="previous"
                  aria-label="Назад к категориям"
                  onClick={() => setCategory(null)}
                >
                  ‹
                </button>
              )}
              <h2 id="dialogTitle">{title}</h2>
              <button className="close" aria-label="Закрыть" onClick={() => open(null)}>
                ×
              </button>
            </div>
            {(panel === 'build' || shop) && <Purse state={state} />}
            {panel === 'settings' ? (
              <>
                <div className="settings audioSettings">
                  {music.control}
                  <button
                    className="audioBtn"
                    aria-label={state.effects ? 'Выключить звуки' : 'Включить звуки'}
                    aria-pressed={state.effects}
                    onClick={() => act({ kind: 'effects' })}
                  >
                    Звуки
                    <Icon name={state.effects ? 'sound' : 'mute'} size={27} />
                  </button>
                </div>
                <Settings {...display} />
              </>
            ) : panel === 'build' ? (
              <Construction index={category} select={setCategory} level={levelProgress(state.xp).level} />
            ) : shop ? (
              <Premium tab={tab} select={setTab} special={panel === 'offers'} />
            ) : panel === 'level' || panel === 'ranks' ? (
              <LevelInfo xp={state.xp} all={panel === 'ranks'} more={() => open('ranks')} />
            ) : market ? (
              <Market key={panel} state={state} buy={panel === 'buy'} act={act} open={open} />
            ) : panel === 'barn' ? (
              <Store state={state} open={open} />
            ) : !field ? (
              <Soon page={panel} />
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
