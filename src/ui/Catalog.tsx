import { Icon, type Art } from './Icon'
import type { FarmState } from '../game/systems'
import { levelProgress } from '../game/systems'
import { useEffect, useRef, useState } from 'react'

const sprites = [
  'mill',
  'field',
  'animals',
  'bench',
  'pets',
  'crate',
  'bakery',
  'coop',
  'apple',
  'gold',
  'gems',
  'basket',
  'gift',
  'friends',
  'notice',
  'build',
] as const
type Sprite = (typeof sprites)[number]
type Picture = Sprite | Art

export function Picture({ name, size = 48 }: { name: Picture; size?: number }) {
  const i = sprites.indexOf(name as Sprite)
  return i < 0 ? (
    <Icon name={name as Art} size={size} />
  ) : (
    <span
      aria-hidden="true"
      className="sprite"
      style={{
        width: size,
        height: size,
        backgroundPosition: ((i % 4) * 100) / 3 + '% ' + (Math.floor(i / 4) * 100) / 3 + '%',
      }}
    />
  )
}

export function Counter({
  value,
  motion = true,
  group = true,
}: {
  value: number
  motion?: boolean
  group?: boolean
}) {
  const [shown, set] = useState(value)
  const last = useRef(value)
  useEffect(() => {
    if (!motion || matchMedia('(prefers-reduced-motion: reduce)').matches || value === last.current) {
      last.current = value
      set(value)
      return
    }
    const start = performance.now(),
      from = last.current
    const interval = window.setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / 220)
      last.current = Math.round(from + (value - from) * (1 - (1 - t) ** 3))
      set(last.current)
      if (t === 1) clearInterval(interval)
    }, 24)
    return () => window.clearInterval(interval)
  }, [value, motion])
  return <>{group ? shown.toLocaleString('ru-RU') : shown}</>
}

export const pending = {
  mail: ['Почта', 'mail', 'Здесь появятся письма от жителей.'],
  tasks: ['Задания', 'tasks', 'Здесь будут цели и награды за развитие фермы.'],
  achievements: ['Достижения', 'trophy', 'Здесь будут храниться твои награды.'],
  friends: ['Друзья', 'friends', 'Здесь можно будет найти фермы друзей.'],
  orders: ['Заказы', 'notice', 'Здесь жители будут оставлять заказы на продукты.'],
} as const
export type Future = keyof typeof pending
export function Soon({ page }: { page: Future }) {
  const [, image, copy] = pending[page]
  return (
    <div className="soon">
      <Picture name={image} size={94} />
      <h3>В разработке</h3>
      <p>{copy}</p>
    </div>
  )
}

type Blueprint = [name: string, picture: Picture, coins: number, level: number, time: string]
type Group = { title: string; picture: Picture; items: Blueprint[] }
// Read-only previews. These definitions are not linked to any transaction.
export const catalog: Group[] = [
  {
    title: 'Производство',
    picture: 'mill',
    items: [
      ['Мельница', 'mill', 850, 3, '5 мин'],
      ['Пекарня', 'bakery', 1200, 5, '10 мин'],
    ],
  },
  {
    title: 'Ферма и грядки',
    picture: 'field',
    items: [
      ['Грядка', 'field', 50, 1, '10 с'],
      ['Яблоня', 'apple', 120, 2, '1 мин'],
    ],
  },
  {
    title: 'Животные',
    picture: 'animals',
    items: [
      ['Курятник', 'coop', 250, 2, '2 мин'],
      ['Коровник', 'barn', 600, 4, '5 мин'],
    ],
  },
  {
    title: 'Декорации',
    picture: 'bench',
    items: [
      ['Садовая скамья', 'bench', 80, 1, '15 с'],
      ['Садовая яблоня', 'apple', 150, 3, '30 с'],
    ],
  },
  { title: 'Питомцы', picture: 'pets', items: [['Домик для питомцев', 'pets', 350, 5, '3 мин']] },
  { title: 'Инвентарь построек', picture: 'crate', items: [] },
]

export function Construction({
  index,
  select,
  level,
}: {
  index: number | null
  select: (id: number) => void
  level: number
}) {
  if (index === null)
    return (
      <div className="catalogGrid">
        {catalog.map(({ title, picture }, i) => (
          <button key={title} onClick={() => select(i)}>
            <Picture name={picture} size={90} />
            <strong>{title}</strong>
          </button>
        ))}
      </div>
    )
  const group = catalog[index]
  if (!group.items.length)
    return (
      <div className="soon">
        <Picture name="crate" size={96} />
        <h3>Пока пусто</h3>
        <p>Здесь появятся убранные с карты постройки.</p>
      </div>
    )
  return (
    <>
      <p className="caption">Предпросмотр · Строительство в разработке</p>
      <div className="listings">
        {group.items.map(([label, art, cost, required, time]) => (
          <article className="listing" key={label}>
            <Picture name={art} size={84} />
            <div>
              <h3>{label}</h3>
              <div className="facts">
                <Icon name="coin" size={21} />
                {cost}
                <Icon name="time" size={19} />
                {time}
              </div>
              <div className="requirement">
                <Icon name="lock" size={18} />
                {level < required ? 'Нужен уровень ' + required : 'Уровень ' + required + ' · В разработке'}
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

type Offer = [title: string, picture: Sprite, contents: string, stars: number]
export const collections = ['Кристаллы', 'Монеты', 'Наборы', 'Премиум'] as const
export type ShopTab = (typeof collections)[number]
const offers: Record<ShopTab, Offer[]> = {
  Кристаллы: [
    ['Горсть кристаллов', 'gems', '20 кристаллов', 25],
    ['Синий мешочек', 'gems', '50 кристаллов', 60],
  ],
  Монеты: [
    ['Карманные монеты', 'gold', '250 монет', 15],
    ['Золотой запас', 'gold', '600 монет', 35],
  ],
  Наборы: [
    ['Корзинка фермера', 'basket', '300 монет и 10 кристаллов', 30],
    ['Подарок урожая', 'gift', '500 монет и 25 кристаллов', 55],
  ],
  Премиум: [
    ['Большая корзина', 'basket', '1 500 монет и 80 кристаллов', 160],
    ['Золотая осень', 'gift', '2 500 монет и 120 кристаллов', 240],
  ],
}

export function Purse({ state }: { state: FarmState }) {
  return (
    <div className="purse">
      <Icon name="coin" size={23} />
      {state.coins.toLocaleString('ru-RU')}
      <Icon name="gem" size={24} />
      {state.crystals.toLocaleString('ru-RU')}
      <Icon name="star" size={24} />
      Ур. {levelProgress(state.xp).level}
    </div>
  )
}

export function Premium({
  tab,
  select,
  special,
}: {
  tab: ShopTab
  select: (t: ShopTab) => void
  special: boolean
}) {
  return (
    <>
      {!special && (
        <div className="shopTabs">
          {collections.map((t) => (
            <button aria-pressed={t === tab} key={t} onClick={() => select(t)}>
              {t}
            </button>
          ))}
        </div>
      )}
      <p className="caption">Предпросмотр · Оплата недоступна</p>
      <div className="listings">
        {offers[special ? 'Наборы' : tab].map(([title, picture, description, price]) => (
          <article key={title} className="listing">
            <Picture name={picture} size={84} />
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
              <button className="pay" disabled>
                <Icon name="lock" size={16} />
                {price} Telegram Stars
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
