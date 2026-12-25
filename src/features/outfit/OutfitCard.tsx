import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Shirt, Umbrella, Glasses, Sparkles } from 'lucide-react'
import type { Forecast } from '../weather/api'
import { summarize } from './brief'
import {
  validateOutfit,
  wardrobe,
  type WeatherBrief,
  type Garment,
} from '../../../shared/outfit'
import './outfit.css'
import { postAdvice } from '../advice'
import Preview from '../sharing/Preview'
import { formatPreview, type PreviewContext } from '../sharing/formatPreview'

async function requestAdvice(brief: WeatherBrief, signal: AbortSignal) {
  const result = validateOutfit(await postAdvice(brief, signal), brief)
  if (!result) throw new Error('Invalid outfit')
  return result
}
const path = {
  shorts: 'M6 4H18L20 17H14L12 10L10 17H4ZM6 7H18',
  pants: 'M6 3H18L20 21H14L12 9L10 21H4ZM6 6H18M6 10Q9 10 9 6M18 10Q15 10 15 6',
  boots: 'M4 3H13V12L20 15Q22 16 21 20H4ZM4 17H21M9 7H13M9 10H13',
  shoe: 'M3 10L7 12L12 8L16 13L21 15V19H3ZM3 16H21M11 13L14 11',
  scarf: 'M5 3Q12 7 19 3V9Q12 13 5 9ZM8 11V21H13V11M15 10L17 18L21 17L18 10',
  outer:
    'M9 3L4 6L2 16L5 17L7 10V21H17V10L19 17L22 16L20 6L15 3L12 8ZM12 8V21M9 3H15',
}
const shapes: Partial<Record<Garment, string>> = {
  shorts: path.shorts,
  trousers: path.pants,
  lined: path.pants,
  jeans: path.pants,
  lightPants: path.pants,
  boots: path.boots,
  sneakers: path.shoe,
  sandals: path.shoe,
  scarf: path.scarf,
  parka: path.outer,
  coat: path.outer,
  raincoat: path.outer,
  cardigan: path.outer,
  jacket: path.outer,
}
function GarmentIcon({ item }: { item: Garment }) {
  if (item === 'umbrella') return <Umbrella />
  if (item === 'hat') return <Glasses />
  const shape = shapes[item]
  return shape ? (
    <svg
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      <path d={shape} />
    </svg>
  ) : (
    <Shirt />
  )
}
function reason(brief: WeatherBrief) {
  if (brief.sky === 'snow') return 'snowTip'
  if (brief.sky === 'storm' || brief.sky === 'rain') return 'rainTip'
  if ((brief.rainChance ?? 0) >= 50) return 'possibleRain'
  if (brief.feels < 6) return 'coldTip'
  if ((brief.wind ?? 0) >= 25) return 'windTip'
  if (brief.feels < 21) return 'coolTip'
  if ((brief.uv ?? 0) >= 3) return 'sunTip'
  return brief.feels >= 26 ? 'hotTip' : 'mildTip'
}
export default function OutfitCard({
  data,
  now,
  preview,
}: {
  data: Forecast
  now: number
  preview: PreviewContext
}) {
  const { t, i18n } = useTranslation()
  const brief = summarize(data, now, i18n.language)
  const query = useQuery({
    queryKey: ['outfit', brief],
    queryFn: ({ signal }) => requestAdvice(brief, signal),
    enabled: import.meta.env.MODE !== 'pages',
    retry: false,
    staleTime: 30 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    retryOnMount: false,
    refetchOnReconnect: false,
  })
  const advice = query.isError ? undefined : query.data
  const items = advice?.items ?? wardrobe(brief).map((group) => group[0])
  const source = advice ? t('aiOutfit') : t('localOutfit')
  const pieces = items.map((item) => t('pieces.' + item))
  return (
    <section className="glass outfit" aria-labelledby="outfit-title">
      <div className="outfit-heading">
        <h3 id="outfit-title">
          <Shirt size={21} />
          {t('wear')}
        </h3>
        <span className="advice-source" role="status">
          {advice && <Sparkles size={14} />}
          {source}
        </span>
      </div>
      <p>{advice?.text ?? t(reason(brief))}</p>
      <ul>
        {items.map((item, index) => (
          <li key={item}>
            <span aria-hidden="true">
              <GarmentIcon item={item} />
            </span>
            {pieces[index]}
          </li>
        ))}
      </ul>
      <Preview
        key={preview.cityId + '-' + i18n.language}
        getText={() =>
          formatPreview(data, preview, pieces, source, i18n.language, t)
        }
      />
    </section>
  )
}
