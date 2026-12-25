// Os instantes horários são absolutos. O relógio do destino pode saltar ou repetir uma hora.
export function nextHours(times: number[], now: number) {
  const start = times.findIndex((s) => s * 1000 > now)
  if (start < 0) return []
  return times
    .slice(start, start + 24)
    .map((time, index) => ({ time, index: start + index }))
}
export function dayKey(now: number, zone: string) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}
// A Open-Meteo fixa o offset para os limites diários. Meio-dia evita deslocar a data na mudança de horário.
export function dailyNoon(time: number) {
  return (time + 43200) * 1000
}
export function localDays(times: number[], now: number, zone: string) {
  const today = dayKey(now, zone)
  return times
    .map((time, index) => ({ date: dailyNoon(time), index }))
    .filter(({ date }) => dayKey(date, zone) >= today)
    .slice(0, 7)
}
