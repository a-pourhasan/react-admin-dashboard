import { useState } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EmptyState } from './EmptyState'
import { PersistenceNotice } from '@/components/layout/PersistenceNotice'
import { Modal, ModalActions } from './Modal'
import { useUsersStore } from '@/store/usersStore'
import { useNotificationStore } from '@/store/notificationStore'

function ModalHarness({ onConfirm = vi.fn() }: { onConfirm?: () => void }) {
  const [open, setOpen] = useState(false)
  return <>
    <button type="button" onClick={() => setOpen(true)}>Open confirm</button>
    <Modal open={open} onClose={() => setOpen(false)} title="Confirm change"
      footer={<ModalActions onCancel={() => setOpen(false)} onConfirm={onConfirm} confirmLabel="Confirm" />}>
      <p>Are you sure?</p>
    </Modal>
  </>
}

describe('shared dialog and feedback', () => {
  it('names the dialog, contains keyboard focus, closes with Escape, and restores focus', async () => {
    const user = userEvent.setup()
    render(<ModalHarness />)
    const opener = screen.getByRole('button', { name: 'Open confirm' })
    await user.click(opener)
    const dialog = screen.getByRole('dialog', { name: 'Confirm change' })
    expect(dialog).toHaveFocus()
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: 'Confirm' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it('keeps cancel and confirm actions explicit and provides an accessible empty state', async () => {
    const onConfirm = vi.fn()
    const user = userEvent.setup()
    render(<><ModalHarness onConfirm={onConfirm} /><EmptyState title="No matching records." description="Adjust filters." /></>)
    expect(screen.getByRole('status')).toHaveTextContent('No matching records.')
    await user.click(screen.getByRole('button', { name: 'Open confirm' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Open confirm' }))
    await user.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('announces browser persistence failures through the existing shared notice', () => {
    useUsersStore.setState({ persistenceError: 'Saved user changes could not be written.' })
    useNotificationStore.setState({ persistenceError: 'Saved notifications could not be written.' })
    render(<PersistenceNotice />)
    expect(screen.getByRole('status')).toHaveTextContent('Saved user changes could not be written.')
    expect(screen.getByRole('status')).toHaveTextContent('Saved notifications could not be written.')
  })

  it('closes the modal when the backdrop is clicked', () => {
    render(<ModalHarness />)
    fireEvent.click(screen.getByRole('button', { name: 'Open confirm' }))
    fireEvent.click(screen.getByRole('dialog').parentElement!.firstElementChild!)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
