import { screen, waitFor } from '@testing-library/react'
import { renderWithQueryClient } from '@/test-utils'
import { UsersList } from '../UsersList'

describe('UsersList', () => {
  it('renders mock users', async () => {
    renderWithQueryClient(<UsersList />)
    await waitFor(() => expect(screen.getByText(/Ada Lovelace/i)).toBeInTheDocument())
    expect(screen.getByText(/Linus Torvalds/i)).toBeInTheDocument()
  })
})
