import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { RouteLoadingFallback } from './RouteLoadingFallback'

it('announces lazy route loading to assistive technology', () => {
  render(<RouteLoadingFallback />)

  expect(screen.getByRole('status', { name: 'Loading page' })).toBeInTheDocument()
})
