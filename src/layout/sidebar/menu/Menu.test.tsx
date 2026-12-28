import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Menu from './Menu'

describe('Menu', () => {
  it('links to the site pages, without the technical API stats page', () => {
    render(
      <MemoryRouter>
        <Menu />
      </MemoryRouter>,
    )
    const hrefs = screen.getAllByRole('link').map((link) => link.getAttribute('href'))
    expect(hrefs).toContain('/map')
    expect(hrefs).toContain('/about')
    expect(hrefs).not.toContain('/stride-lite-status')
  })
})
