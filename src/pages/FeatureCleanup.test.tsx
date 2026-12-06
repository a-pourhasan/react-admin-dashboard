import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { UsersPage } from './UsersPage'

describe('unfinished feature controls', () => {
  it('does not show the non-functional Add User button', () => {
    render(<UsersPage />)
    expect(screen.queryByRole('button', { name: /add user/i })).not.toBeInTheDocument()
  })
})
