import { useTranslation } from 'react-i18next'
import {
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  CloudSun,
  CloudMoon,
  Thermometer,
} from 'lucide-react'
import { condition } from './api'
export default function Sky({
  code,
  day = 1,
  size = 30,
}: {
  code?: number | null
  day?: number | null
  size?: number
}) {
  const { t } = useTranslation()
  const sky = condition(code ?? -1)
  const Icon = {
    clear: day ? Sun : Moon,
    mostlyClear: day ? CloudSun : CloudMoon,
    partial: day ? CloudSun : CloudMoon,
    cloudy: Cloud,
    fog: CloudFog,
    storm: CloudLightning,
    rain: CloudRain,
    drizzle: CloudRain,
    freezing: CloudRain,
    snow: CloudSnow,
    unknown: Thermometer,
  }[sky]
  return (
    <Icon
      className="sky-icon"
      role="img"
      aria-label={t(sky)}
      size={size}
      strokeWidth={1.6}
    />
  )
}
