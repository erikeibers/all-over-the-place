import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { it, expect } from 'vitest'
import App from './App'

it('identifica o projeto e informa o estado da aplicação', () => {
  render(<App />)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'All Over the Place',
  )
  expect(screen.getByText('Projeto em desenvolvimento.')).toBeVisible()
})
