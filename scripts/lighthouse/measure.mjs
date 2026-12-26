import { navigation } from 'lighthouse'
import puppeteer from 'puppeteer-core'

import assert from 'node:assert/strict'
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const executablePath = process.env.CHROMIUM_PATH
assert(
  executablePath,
  'Defina CHROMIUM_PATH para o Chromium Headless Shell do Playwright',
)
const url = 'http://127.0.0.1:4187/'
mkdirSync('test-results/performance', { recursive: true })
const dir = 'dist/client/assets/'
for (const file of readdirSync(dir).filter((f) => /\.(js|css)$/.test(f))) {
  const data = readFileSync(dir + file)
  console.log(file, data.length, gzipSync(data).length)
}
const city = {
  id: 1,
  name: 'São Paulo',
  country: 'Brasil',
  latitude: -23,
  longitude: -46,
}
// Meia-noite em São Paulo (UTC−3). Apenas o navegador de teste recebe os dados.
const day = Math.floor((Date.now() / 1000 - 10800) / 86400) * 86400 + 10800
const days = Array.from({ length: 8 }, (_, i) => day + i * 86400)
const series = (n, value) => Array(n).fill(value)
const forecast = {
  timezone: 'America/Sao_Paulo',
  current: {
    temperature_2m: 22,
    apparent_temperature: 23,
    weather_code: 2,
    is_day: 1,
    relative_humidity_2m: 70,
    wind_speed_10m: 12,
    wind_direction_10m: 90,
    pressure_msl: 1013,
    uv_index: 3,
  },
  hourly: {
    time: Array.from({ length: 48 }, (_, i) => day + i * 3600),
    temperature_2m: series(48, 22),
    weather_code: series(48, 2),
    precipitation_probability: series(48, 0),
  },
  daily: {
    time: days,
    temperature_2m_min: series(8, 18),
    temperature_2m_max: series(8, 27),
    weather_code: series(8, 2),
    precipitation_probability_max: series(8, 0),
    sunrise: days.map((d) => d + 21600),
    sunset: days.map((d) => d + 64800),
  },
}
const fixtures = new Map([
  ['geocoding-api.open-meteo.com', { results: [city] }],
  ['api.open-meteo.com', forecast],
  ['air-quality-api.open-meteo.com', { current: { us_aqi: 20 } }],
])
async function measure(screen, i) {
  const browser = await puppeteer.launch({ executablePath, headless: 'shell' })
  try {
    const page = await browser.newPage()
    await page.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: 'light' },
      { name: 'prefers-reduced-motion', value: 'no-preference' },
    ])
    await page.setRequestInterception(true)
    page.on('request', (req) => {
      const target = new URL(req.url())
      const body = fixtures.get(target.hostname)
      if (body)
        return req.respond({
          headers: { 'Access-Control-Allow-Origin': '*' },
          contentType: 'application/json',
          body: JSON.stringify(body),
        })
      return req.url().startsWith(url) ? req.continue() : req.abort()
    })
    const dashboard = screen === 'dashboard'
    const ready = dashboard ? '.result .degrees' : '.examples'
    const { lhr } = await navigation(
      page,
      async () => {
        await page.goto(url)
        await page.waitForSelector('.examples', { visible: true })
        if (dashboard) {
          await page.type('[role=combobox]', 'Sao')
          await page.waitForSelector('[role=option]', { visible: true })
          await page.click('[role=option]')
          await page.waitForSelector('.hours li', { visible: true })
        }
        await page.waitForSelector(ready, { visible: true })
      },
      {
        flags: {
          onlyCategories: ['performance'],
          // Diagnóstico sem peso que navega para fora da SPA e pode perder a cidade.
          skipAudits: ['bf-cache'],
          formFactor: 'mobile',
          throttlingMethod: 'simulate',
          output: 'json',
        },
      },
    )
    assert.equal(lhr.finalDisplayedUrl, url + (dashboard ? '#/forecast/1' : ''))
    assert(!lhr.runtimeError, lhr.runtimeError?.message)
    assert.equal(page.url(), lhr.finalDisplayedUrl)
    await page.waitForSelector(ready, { visible: true, timeout: 3000 })
    if (dashboard) {
      assert.equal(new URL(page.url()).hash, '#/forecast/1')
      assert.equal(
        await page.$eval('.result h2', (el) => el.textContent.trim()),
        city.name,
      )
      assert.equal(
        await page.$eval('.degrees', (el) => el.textContent.trim()),
        '22°C',
      )
      assert.equal((await page.$$('.hours li')).length, 24)
      assert.equal((await page.$$('.days li')).length, 7)
    }
    if (i === 1)
      console.log(
        lhr.lighthouseVersion,
        await browser.version(),
        lhr.configSettings.throttling,
        lhr.configSettings.screenEmulation,
      )
    const score = lhr.categories.performance.score
    assert.equal(typeof score, 'number')
    console.log(
      screen,
      i,
      page.url(),
      score,
      lhr.runWarnings,
      ...[
        'first-contentful-paint',
        'largest-contentful-paint',
        'total-blocking-time',
        'cumulative-layout-shift',
        'speed-index',
      ].map((key) => lhr.audits[key].displayValue),
    )
    writeFileSync(
      'test-results/performance/' + screen + i + '.json',
      JSON.stringify(lhr),
    )
    return score * 100
  } finally {
    await browser.close()
  }
}
for (const screen of ['entrada', 'dashboard']) {
  const scores = []
  for (let i = 1; i <= 3; i++) scores.push(await measure(screen, i))
  const median = scores.sort((a, b) => a - b)[1]
  console.log(screen, median)
  if (median < 90) process.exitCode = 1
}
