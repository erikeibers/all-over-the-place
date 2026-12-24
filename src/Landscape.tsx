import { memo, useSyncExternalStore } from 'react'
import Particles from './features/atmosphere/Particles'
import type { Scene } from './features/atmosphere/scene'
import './features/atmosphere/scene.css'

const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
function subscribe(listener: () => void) {
  document.addEventListener('visibilitychange', listener)
  reducedMotion?.addEventListener('change', listener)
  return () => {
    document.removeEventListener('visibilitychange', listener)
    reducedMotion?.removeEventListener('change', listener)
  }
}
function suspended() {
  return document.hidden || !!reducedMotion?.matches
}

// Relevo reproduzível. As camadas compartilham o mesmo horizonte.
function noise(i: number) {
  const n = Math.sin(i * 32.743) * 43758.54
  return n - Math.floor(n)
}
function ridge(heights: number[], seed: number, trees = 0) {
  const step = 1440 / (heights.length - 1)
  let d = 'M0 900'
  for (let x = 0; x < 1440; x += 2) {
    const i = Math.floor(x / step)
    const y =
      heights[i] +
      (heights[i + 1] - heights[i]) * (x / step - i) +
      Math.sin(x / 19 + seed) * 4 +
      Math.sin(x / 7) * 2 +
      noise(x + seed) * 4
    const h = noise(seed + x) * trees
    d +=
      'L' + x + ' ' + Math.round(y - h) + (trees ? 'l2 ' + Math.round(h) : '')
  }
  return d + 'L1440 ' + heights.at(-1) + 'V900Z'
}
const layers = [
  ridge(
    [
      558, 596, 566, 615, 589, 630, 654, 625, 664, 646, 677, 615, 649, 600, 631,
      571, 582,
    ],
    2,
  ),
  ridge(
    [
      604, 570, 611, 632, 660, 641, 685, 692, 679, 703, 685, 704, 660, 638, 577,
      634, 594,
    ],
    8,
  ),
  ridge(
    [
      630, 656, 641, 688, 701, 712, 738, 716, 732, 718, 734, 703, 677, 681, 656,
      603, 560,
    ],
    5,
    8,
  ),
  ridge(
    [
      614, 657, 685, 709, 735, 750, 761, 765, 775, 769, 757, 740, 728, 696, 677,
      625, 620,
    ],
    4,
    16,
  ),
  ridge(
    [
      666, 687, 735, 745, 787, 805, 818, 842, 831, 816, 795, 784, 773, 741, 720,
      687, 643,
    ],
    9,
    22,
  ),
]
const trees = Array.from({ length: 120 }, (_, i) => {
  const x = noise(i + 11) * 1440
  const size = (0.16 + noise(i + 3) * 0.88) * (0.36 + Math.abs(x - 720) / 600)
  return (
    <use
      key={i}
      href="#pine"
      transform={
        'translate(' +
        x +
        ' ' +
        (896 - 145 * ((720 - x) / 720) ** 2) +
        ') scale(' +
        size +
        ')'
      }
    />
  )
})
export default memo(function Landscape({
  scene,
  paused,
}: {
  scene?: Scene
  paused: boolean
}) {
  const inactive = useSyncExternalStore(subscribe, suspended)
  const stopped = paused || inactive
  const effect = scene?.effect
  return (
    <div
      className="landscape"
      aria-hidden="true"
      data-phase={scene?.phase}
      data-sky={scene?.sky}
      data-stopped={stopped}
    >
      {effect === 'stars' && (
        <Particles effect="stars" wind={0} density={0.55} paused={stopped} />
      )}
      {(!scene || scene.open) && <div className="orb" />}
      <svg className="sky" viewBox="0 0 1440 900" preserveAspectRatio="none">
        {!scene &&
          Array.from({ length: 120 }, (_, i) => (
            <circle
              key={i}
              cx={1440 * noise(i + 1)}
              cy={noise(i + 25) * 430}
              r={0.45 + noise(i + 50) * 1.1}
              fill="white"
              opacity={noise(i + 100) * 0.8}
            />
          ))}
        <g className="drift" fill="var(--cloud)">
          <path d="M-100 368Q35 348 113 363Q187 359 256 379L354 384Q205 392 94 382L-100 388ZM-30 408Q90 397 151 412L-30 420Z" />
          <path d="M1030 292Q1085 285 1148 285Q1224 249 1336 268Q1413 244 1500 237V285Q1311 299 1030 292M1250 316Q1313 307 1418 312Q1381 321 1250 316" />
          <path d="M825 552Q941 531 1041 546L1167 554Q1046 559 825 552M-20 514Q157 482 284 510L473 525L-20 530M1128 477Q1265 462 1320 466L1490 446V475Z" />
        </g>
        {scene && scene.sky !== 'clear' && scene.sky !== 'unknown' && (
          <g className="cloud-bank">
            <defs>
              <linearGradient id="vapor" x2="0" y2="1">
                <stop stopColor="var(--cloud-light)" />
                <stop offset="1" stopColor="var(--cloud-base)" />
              </linearGradient>
              <path
                id="cumulus"
                fill="url(#vapor)"
                d="M0 130Q3 110 48 107C54 77 88 62 124 71C150 -12 269 -25 305 58C345 36 401 57 410 92Q470 93 488 124Q398 141 287 136Q109 147 0 130Z"
              />
            </defs>
            <g className="cloud-far">
              <use
                href="#cumulus"
                transform="translate(-138 202) scale(1.1 .96)"
              />
              <use
                href="#cumulus"
                transform="translate(968 156) scale(1.29 1.1)"
              />
              <use
                href="#cumulus"
                transform="translate(548 357) scale(.66 .53)"
              />
            </g>
            {scene.sky !== 'mostlyClear' && (
              <g className="cloud-near">
                <use
                  href="#cumulus"
                  transform="translate(-270 287) scale(1.8 1.21)"
                />
                <use
                  href="#cumulus"
                  transform="translate(904 370) scale(1.55 .94)"
                />
                {!scene.open && (
                  <use
                    href="#cumulus"
                    transform="translate(184 14) scale(2.2 1.56)"
                  />
                )}
              </g>
            )}
          </g>
        )}
        {(!scene || (scene.open && scene.phase !== 'night')) && (
          <g
            fill="none"
            stroke="var(--birds)"
            strokeWidth="2.5"
            strokeLinecap="round"
          >
            <path d="M272 496q12 -2 18 7q6 -12 20 -14M320 469q8 0 12 5q3 -8 12 -9M226 474q8 -1 13 4q2 -6 10 -8M359 513q6 -1 10 4q3 -6 10 -6" />
          </g>
        )}
      </svg>
      <svg
        className="mountains"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
      >
        <defs>
          <path
            id="pine"
            d="M0 -124L-6 -101L-3 -103L-12 -83L-6 -86L-17 -64L-10 -67L-22 -44L-13 -48L-27 -21L-14 -26L-30 -5L-3 -9L-3 8H3V-8L29 -3L14 -25L23 -22L12 -47L21 -42L9 -68L16 -64L6 -87L12 -83L3 -103L6 -100Z"
          />
        </defs>
        {layers.map((d, i) => (
          <path key={i} fill={'var(--ridge' + i + ')'} d={d} />
        ))}
        <g fill="var(--forest)">
          {trees}
          <path d="M0 745Q720 1035 1440 745V900H0Z" />
        </g>
      </svg>
      {scene?.sky === 'fog' && <div className="mist" />}
      {scene && effect && effect !== 'stars' && (
        <Particles
          key={effect}
          effect={effect}
          density={scene.density}
          wind={scene.wind}
          paused={stopped}
        />
      )}
    </div>
  )
})
