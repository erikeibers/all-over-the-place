import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, expect, it, vi } from 'vitest'
import i18n from '../../i18n'
import { basics } from '../../../shared/travel'
import Trip from './Trip'
import { SavedPackingList } from './Checklist'
import { saveTrip, readTrip } from '../localData'

afterEach(() => {
  cleanup()
  void i18n.changeLanguage('pt-BR')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  localStorage.removeItem('aotp:travel')
})

function pendingResponse() {
  let resolve!: (response: Response) => void
  const promise = new Promise<Response>((done) => {
    resolve = done
  })
  return { promise, resolve }
}

it('não sobrescreve nem exclui a mala alterada em outra aba', () => {
  const original = {
    version: 1 as const,
    cityId: 1,
    destination: 'Lisboa',
    start: '2026-12-25',
    end: '2026-12-25',
    items: [...basics],
    checked: [],
  }
  saveTrip(original)
  const remove = vi.fn()
  render(<SavedPackingList onRemove={remove} />)
  fireEvent.click(screen.getByText(/Mala salva · Lisboa/))
  const changed = { ...original, checked: ['documents'] }
  saveTrip(changed)
  fireEvent.click(screen.getByRole('button', { name: 'Atualizar mala' }))
  expect(screen.getByText(/A mala armazenada mudou/)).toBeVisible()
  expect(readTrip()).toEqual(changed)
  vi.spyOn(window, 'confirm').mockReturnValue(true)
  fireEvent.click(screen.getByRole('button', { name: 'Excluir mala' }))
  expect(remove).not.toHaveBeenCalled()
  expect(readTrip()).toEqual(changed)
})

function openTrip() {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  render(
    <Trip
      city={{ id: 1, name: 'Lisboa', latitude: 38, longitude: -9 }}
      now={Date.parse('2026-12-25T12:00Z')}
      data={{
        timezone: 'Europe/Lisbon',
        current: {
          temperature_2m: 0,
          apparent_temperature: 0,
          weather_code: 0,
          is_day: 1,
        },
        daily: {
          time: [Date.parse('2026-12-25') / 1000],
          temperature_2m_min: [0],
          temperature_2m_max: [28],
          precipitation_probability_max: [50],
        },
      }}
    />,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Preparar a mala' }))
  return {
    fetch,
    start: screen.getByLabelText('Ida'),
    end: screen.getByLabelText('Volta'),
    submit: screen.getByRole('button', { name: 'Montar lista' }),
  }
}

it('foca o primeiro campo inválido e impede geração e pedidos externos', () => {
  const { fetch, start, end, submit } = openTrip()
  fireEvent.click(submit)
  expect(start).toHaveFocus()
  expect(start).toHaveAccessibleDescription(
    'Preencha a data com um dia válido.',
  )
  fireEvent.change(start, { target: { value: '2026-12-24' } })
  fireEvent.change(end, { target: { value: '2026-12-25' } })
  fireEvent.click(submit)
  expect(start).toHaveAccessibleDescription(/Escolha hoje/)
  fireEvent.change(start, { target: { value: '2026-12-26' } })
  fireEvent.click(submit)
  expect(end).toHaveFocus()
  expect(end).toHaveAccessibleDescription(/A volta/)
  expect(screen.queryByRole('checkbox')).toBeNull()
  expect(fetch).not.toHaveBeenCalled()
})

it('combina os extremos e a chuva sem repetir itens e descarta a lista ao editar', () => {
  const { fetch, start, end, submit } = openTrip()
  fetch.mockImplementation(() => new Promise(() => {}))
  for (const field of [start, end])
    fireEvent.change(field, { target: { value: '2026-12-25' } })
  fireEvent.click(submit)
  for (const name of ['Blusa térmica', 'Camiseta', 'Guarda-chuva'])
    expect(screen.getByRole('checkbox', { name })).toBeVisible()
  fireEvent.click(screen.getByLabelText('Carregador'))
  fireEvent.change(end, { target: { value: '2027-01-02' } })
  expect(screen.queryByRole('checkbox')).toBeNull()
  fireEvent.change(start, { target: { value: '2027-01-02' } })
  fireEvent.click(submit)
  expect(screen.getByLabelText('Carregador')).not.toBeChecked()
  expect(screen.getAllByRole('checkbox')).toHaveLength(4)
  expect(screen.getByText(/Sem previsão para o período/)).toBeVisible()
  expect(fetch).toHaveBeenCalledTimes(2)
  expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
    purpose: 'travel',
    language: 'pt-BR',
    total: 1,
    covered: 0,
  })
})

const packing = {
  items: [
    ...basics,
    'thermal',
    'lined',
    'parka',
    'boots',
    'scarf',
    'umbrella',
    'linen',
    'lightPants',
    'raincoat',
  ],
}
function enterDates() {
  const form = openTrip()
  for (const field of [form.start, form.end])
    fireEvent.change(field, { target: { value: '2026-12-25' } })
  return form
}

it('mantém a lista e as marcações em memória quando o armazenamento falha', () => {
  vi.stubGlobal('localStorage', undefined)
  const { fetch, submit } = enterDates()
  fetch.mockReturnValue(pendingResponse().promise)
  fireEvent.click(submit)
  fireEvent.click(screen.getByLabelText('Documentos'))
  fireEvent.click(screen.getByRole('button', { name: 'Salvar mala' }))
  expect(screen.getByText(/Não foi possível salvar/)).toBeVisible()
  expect(screen.getByLabelText('Documentos')).toBeChecked()
  fireEvent.click(screen.getByLabelText('Carregador'))
  expect(screen.getByLabelText('Carregador')).toBeChecked()
})

it.each(['pt-BR', 'en'])(
  'envia só o resumo e preserva a peça marcada em %s',
  async (language) => {
    const { fetch, submit } = enterDates()
    await act(async () => {
      await i18n.changeLanguage(language)
    })
    const pending = pendingResponse()
    fetch.mockReturnValue(pending.promise)
    fireEvent.click(submit)
    expect(submit).toBeDisabled()
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
      purpose: 'travel',
      language,
      total: 1,
      covered: 1,
      summary: { min: 0, max: 28, rainChance: 50 },
    })
    const tee = screen.getByLabelText(i18n.t('pieces.tee'))
    fireEvent.click(tee)
    await act(async () => pending.resolve(Response.json(packing)))
    expect(screen.getByText(i18n.t('aiOutfit'))).toBeVisible()
    expect(tee).toBeChecked()
    expect(screen.getByLabelText(i18n.t('pieces.lightPants'))).toBeVisible()
    expect(fetch).toHaveBeenCalledTimes(1)
  },
)

it.each([429, 503, 504, 200])(
  'preserva a lista em falha ou resposta inválida HTTP %i',
  async (status) => {
    const { fetch, submit } = enterDates()
    fetch.mockResolvedValue(
      Response.json({ items: [...basics, 'invalid'] }, { status }),
    )
    fireEvent.click(submit)
    fireEvent.click(screen.getByLabelText('Documentos'))
    expect(await screen.findByText(/IA indisponível/)).toHaveTextContent(
      'Sugestão local',
    )
    expect(screen.getByLabelText('Documentos')).toBeChecked()
    expect(screen.getByLabelText('Camiseta')).toBeVisible()
    expect(fetch).toHaveBeenCalledTimes(1)
  },
)

it('ignora respostas atrasadas mesmo com o mesmo resumo após trocar o período', async () => {
  const { fetch, start, end, submit } = enterDates()
  const old = pendingResponse()
  fetch
    .mockReturnValueOnce(old.promise)
    .mockResolvedValueOnce(Response.json({ items: basics }))
  fireEvent.change(end, { target: { value: '2027-01-01' } })
  fireEvent.change(start, { target: { value: '2027-01-01' } })
  fireEvent.click(submit)
  fireEvent.change(end, { target: { value: '2027-01-02' } })
  fireEvent.change(start, { target: { value: '2027-01-02' } })
  fireEvent.click(submit)
  expect(await screen.findByText(i18n.t('aiOutfit'))).toBeVisible()
  expect(fetch.mock.calls[0][1].signal.aborted).toBe(true)
  await act(async () => old.resolve(Response.json(packing)))
  expect(screen.getByText(i18n.t('aiOutfit'))).toBeVisible()
  expect(screen.getAllByRole('checkbox')).toHaveLength(4)
})
