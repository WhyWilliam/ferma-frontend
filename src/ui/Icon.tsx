import { useId } from 'react'
export type Art =
  | 'wheat'
  | 'coin'
  | 'shop'
  | 'barn'
  | 'box'
  | 'sprout'
  | 'sound'
  | 'mute'
  | 'time'
  | 'star'
  | 'settings'
  | 'trophy'
  | 'camera'
  | 'plan'
  | 'lock'
  | 'gem'
  | 'mail'
  | 'tasks'
export function Icon({ name, size = 32 }: { name: Art; size?: number }) {
  const id = useId()
  const url = (s: string) => 'url(#' + id + s + ')'
  const wheat = (
    <g stroke="#ac580c" strokeWidth="1.5">
      <path d="M22 60 Q32 33 33 11" fill="none" strokeWidth="5" />
      <path d="M22 60 Q32 33 33 11" fill="none" stroke="#fdc242" strokeWidth="2" />
      {[0, 1, 2].map((n) => (
        <g key={n} transform={'translate(' + -n * 1.6 + ' ' + 10 * n + ')'}>
          <path fill={url('gold')} d="M31 27 Q20 26 19 10 Q33 14 31 27Z" />
          <path fill={url('gold')} d="M33 28 Q33 15 47 12 Q45 28 33 28Z" />
        </g>
      ))}
      <path fill={url('gold')} d="M33 18 Q24 12 34 1 Q43 12 33 18Z" />
    </g>
  )
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="art"
      viewBox="0 0 64 64"
      fill="none"
      stroke="#793b19"
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        {Object.entries({
          gold: ['#fff59c', '#ffbe1b', '#ec7e03'],
          red: ['#ff9370', '#ef4829', '#b92714'],
          green: ['#cfee50', '#7cc32d', '#2b8224'],
          wood: ['#ffc273', '#d8853c', '#984616'],
        }).map(([key, c]) => (
          <linearGradient key={key} id={id + key} x2=".22" y2="1">
            <stop stopColor={c[0]} />
            <stop offset=".55" stopColor={c[1]} />
            <stop offset="1" stopColor={c[2]} />
          </linearGradient>
        ))}
      </defs>
      {name === 'gem' && (
        <>
          <path d="M4 23L18 8H46L60 23L32 57Z" fill="#227fd4" stroke="#154796" strokeWidth="3.5" />
          <g stroke="#1b74c8" strokeWidth="1.25">
            <path d="M5 23L18 9L22 23ZM43 23L46 9L59 23Z" fill="#63daff" />
            <path d="M18 9H46L43 23H22Z" fill="#04b8fa" />
            <path d="M22 23L32 9L43 23Z" fill="#b0ffff" />
            <path d="M22 23H43L32 55Z" fill="#20c8ff" />
            <path d="M43 23H59L32 55Z" fill="#1666cf" />
          </g>
          <path d="M10 22L20 12H30" stroke="#e6ffff" strokeWidth="4" />
        </>
      )}
      {name === 'mail' && (
        <g transform="rotate(-9 32 32)">
          <rect x="4" y="12" width="56" height="41" rx="6" fill={url('wood')} />
          <path d="M6 48L31 28L58 49Q57 52 54 52H10Q7 52 6 48" fill="#ffe5aa" />
          <path d="M5 16L29 37Q32 39 35 37L59 16Q58 12 54 12H10Q6 12 5 16Z" fill="#fff5da" />
          <circle cx="32" cy="36" r="8" fill={url('red')} />
          <path d="M29 34L31 33" stroke="#fff1ce" />
        </g>
      )}
      {name === 'tasks' && (
        <g transform="rotate(7 32 32)">
          <rect x="9" y="7" width="46" height="53" rx="6" fill={url('wood')} />
          <rect x="14" y="12" width="36" height="42" rx="3" fill="#fff8d9" strokeWidth="1.5" />
          <path d="M21 15V8H27Q27 0 37 4L39 8H43V15Z" fill={url('gold')} />
          <path d="M19 26L23 30L29 21M19 40L23 44L29 35" stroke="#529422" strokeWidth="4" />
          <path d="M34 26H44M34 40H44" stroke="#bd8654" strokeWidth="4" />
        </g>
      )}
      {name === 'star' && (
        <>
          <path
            d="M27 7Q32 -1 37 7L44 18L57 21Q65 23 59 30L50 40L51 54Q51 62 44 59L32 53L20 59Q13 62 13 54L14 40L5 30Q-1 23 7 21L20 18Z"
            fill="#db7516"
            transform="translate(0 2)"
          />
          <path
            d="M27 6Q32 -1 37 6L44 17L57 20Q65 22 59 29L49 39L50 52Q51 60 44 57L32 51L20 57Q13 60 14 52L15 39L5 29Q-1 22 7 20L20 17Z"
            fill={url('gold')}
            stroke="#b6550a"
          />
          <path d="M9 24L22 21L30 8" stroke="#fffacc" strokeWidth="4" />
        </>
      )}
      {name === 'settings' && (
        <>
          <path
            fill={url('wood')}
            strokeWidth="3"
            d="M26 4H38L40 12L45 14L52 10L60 20L54 26L55 31L62 35L58 46L50 45L46 50L46 58L35 61L31 54L25 53L20 59L10 52L13 44L9 39L2 38L3 26L11 24L14 19L10 12L20 6L25 12L26 12Z"
          />
          <circle cx="32" cy="32" r="13" fill="#8e461c" />
          <circle cx="32" cy="34" r="10" fill="#ffefbc" />
          <path d="M17 25Q21 15 33 15" stroke="#ffdb83" strokeWidth="4" />
        </>
      )}
      {name === 'trophy' && (
        <>
          <path d="M18 14H5Q2 33 24 34M46 14H59Q62 33 40 34" strokeWidth="7" />
          <path d="M18 14H5Q2 33 24 34M46 14H59Q62 33 40 34" strokeWidth="3" stroke="#ffbb19" />
          <path fill={url('gold')} d="M14 9H50Q50 34 36 39L38 47H43V51H21V47H26L28 39Q14 34 14 9Z" />
          <rect x="11" y="5" width="42" height="7" rx="3.5" fill="#ffcf32" />
          <path d="M20 16Q20 24 24 29" stroke="#fffab6" strokeWidth="4" />
          <path
            d="M32 14L35 20L41 21L36 26L38 32L32 29L26 32L28 26L23 21L29 20Z"
            fill="#ffeb70"
            stroke="#cb6f11"
            strokeWidth="1.6"
          />
          <rect x="14" y="50" width="36" height="10" rx="3" fill={url('wood')} />
          <path d="M25 55H39" stroke="#ffd239" strokeWidth="5" />
        </>
      )}
      {name === 'camera' && (
        <>
          <path
            d="M8 22V14Q8 8 14 8H22M42 8H50Q56 8 56 14V22M56 42V50Q56 56 50 56H42M22 56H14Q8 56 8 50V42"
            stroke="#904719"
            strokeWidth="7"
          />
          <circle cx="32" cy="32" r="10" fill={url('wood')} strokeWidth="4" />
          <path d="M27 30L30 27" stroke="#ffdc8d" strokeWidth="3" />
        </>
      )}
      {name === 'plan' && (
        <>
          <g transform="rotate(-13 30 33)">
            <rect x="6" y="10" width="45" height="44" rx="4" fill="#329ad8" stroke="#225182" />
            <path
              d="M10 15H46V48H10ZM15 42V33L28 20L40 33V42ZM24 42V33H30V42"
              stroke="#e4ffff"
              strokeWidth="2"
            />
          </g>
          <path d="M27 52L31 41L53 8L61 14L39 47Z" fill={url('gold')} />
          <path d="M27 52L31 41L39 47Z" fill="#fff2ca" />
          <path d="M50 12L56 4Q58 2 62 8L58 17Z" fill="#e76338" />
        </>
      )}
      {name === 'lock' && (
        <>
          <path d="M17 31V21C17 1 47 1 47 21V31" strokeWidth="13" />
          <path d="M17 31V21C17 1 47 1 47 21V31" stroke="#f9edce" strokeWidth="6" />
          <rect fill={url('gold')} x="9" y="25" width="46" height="34" rx="8" strokeWidth="4" />
          <circle cx="32" cy="40" r="5" fill="#784019" />
          <path d="M32 40V49" strokeWidth="7" />
        </>
      )}
      {name === 'wheat' && (
        <>
          <g transform="translate(-6,13) rotate(-23 28 46) scale(.8)">{wheat}</g>
          <g transform="translate(7,6) rotate(21 26 49) scale(.91)">{wheat}</g>
          {wheat}
          <path
            d="M24 55Q7 52 6 36Q19 37 24 55M29 56Q41 38 55 42Q45 57 29 56"
            fill={url('green')}
            stroke="#46731e"
          />
          <path d="M19 54L32 56" strokeWidth="5" stroke="#a55717" />
        </>
      )}
      {name === 'coin' && (
        <g transform="rotate(-16 32 32)">
          <ellipse cx="32" cy="34" rx="26" ry="27" fill="#df790e" />
          <circle cx="32" cy="30" r="26" fill={url('gold')} />
          <circle cx="32" cy="30" r="19" fill="#ffa305" stroke="#d67a04" />
          <path
            d="M32 13L37 24L49 26L40 34L42 46L32 40L22 46L24 34L15 26L27 24Z"
            fill="#ffdf53"
            stroke="#e78b07"
          />
          <path d="M13 21Q19 8 33 9" stroke="#fff9ba" strokeWidth="4" />
        </g>
      )}
      {name === 'barn' && (
        <>
          <path fill={url('red')} d="M9 29L17 14L32 7L48 14L55 29V55H9Z" />
          <path
            d="M15 34V51M49 34V51M12 32H52M21 54V34H43V54M22 35L42 53M42 35L22 53"
            stroke="#fff0cb"
            strokeWidth="3.6"
          />
          <path d="M26 19H38V27H26Z" fill="#583533" stroke="#fff1d2" />
          <path d="M4 28L13 11L32 3L51 11L60 28L54 31L46 16L32 10L18 16L10 31Z" fill="#415973" />
          <path d="M7 56H57" strokeWidth="5" />
        </>
      )}
      {name === 'box' && (
        <>
          <path d="M4 23L23 10L60 17L45 31Z" fill="#6a3517" />
          <path d="M7 22L43 29L44 57L8 50Z" fill={url('wood')} />
          <path d="M43 29L59 18L57 45L44 57Z" fill="#ac5926" />
          <path d="M10 33L42 39L57 28M10 41L42 47L57 36" />
          <path d="M6 22L44 29L59 18M10 25V49M41 31V54" stroke="#f4ad5b" strokeWidth="5" />
          <path d="M20 31L31 33" strokeWidth="4" />
        </>
      )}
      {name === 'shop' && (
        <>
          <path d="M10 22H54V55H10Z" fill="#70371b" />
          <path d="M13 24V52M51 24V52" stroke="#e5994e" strokeWidth="5" />
          <path d="M8 41H56V57H8Z" fill={url('wood')} />
          <circle fill={url('red')} cx="22" cy="38" r="6" />
          <circle fill={url('green')} cx="32" cy="36" r="7" />
          <circle fill={url('gold')} cx="41" cy="38" r="6" />
          <path fill="#ffba58" d="M5 42H59V48H5Z" />
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              fill={i % 2 ? '#fff5cd' : url('red')}
              d={'M' + (12 + 8 * i) + ' 8h8L' + (15.8 + i * 10.8) + ' 23v3q-5.4 9-10.8 0v-3Z'}
              strokeWidth="1.65"
            />
          ))}
        </>
      )}
      {name === 'sprout' && (
        <>
          <path d="M32 50Q28 26 40 19" stroke="#3b7b24" strokeWidth="5" />
          <path
            d="M30 38Q7 40 5 16Q30 15 30 38M34 28Q33 5 59 5Q58 29 34 28"
            fill={url('green')}
            stroke="#317224"
          />
          <path d="M8 55Q10 43 23 45Q32 37 41 45Q54 44 57 55Z" fill={url('wood')} />
        </>
      )}
      {name === 'time' && (
        <>
          <circle cx="32" cy="32" r="25" fill="#fffdf3" stroke="#bb6e26" strokeWidth="6" />
          <path d="M32 16V33L43 40" strokeWidth="5" />
        </>
      )}
      {(name === 'sound' || name === 'mute') && (
        <>
          <path fill={url('gold')} d="M6 24H17L33 10V54L17 41H6Z" />
          {name === 'sound' ? (
            <path d="M42 22Q51 32 42 42M50 14Q67 32 50 50" strokeWidth="5" stroke="#427d21" />
          ) : (
            <path strokeWidth="6" stroke="#cd3922" d="M43 23L58 41M58 23L43 41" />
          )}
        </>
      )}
    </svg>
  )
}
